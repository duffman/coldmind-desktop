import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { GoogleGenAI } from '@google/genai';
import type { Chat as GeminiChat, Content as GeminiContent } from '@google/genai';
import type { Tab, Content } from '../types';
import { INITIAL_TABS } from '../constants';
import { SettingsIcon } from './icons/SettingsIcon';
import { Chat } from './Chat';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { AIAvatarIcon } from './icons/AIAvatarIcon';

const API_KEY = import.meta.env.GEMINI_API_KEY || '';

export const ChromeTabs = () => {
  const [tabs, setTabs] = useState<Tab[]>(INITIAL_TABS);
  const [activeTab, setActiveTab] = useState<string>(tabs[0]?.id || '');
  const [chatSessions, setChatSessions] = useState<Record<string, GeminiChat>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const aiRef = useRef<GoogleGenAI | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!API_KEY) {
      console.error("API_KEY is not set. Please provide a valid Gemini API key.");
      return;
    }
    aiRef.current = new GoogleGenAI({ apiKey: API_KEY });
    const initialSessions: Record<string, GeminiChat> = {};
    tabs.forEach(tab => {
        // Convert our Content type to Gemini's Content type
        const geminiHistory: GeminiContent[] = tab.history.map(content => ({
            role: content.role,
            parts: content.parts
        }));
        initialSessions[tab.id] = aiRef.current!.chats.create({
            model: 'gemini-2.5-flash',
            history: geminiHistory
        });
    });
    setChatSessions(initialSessions);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const addTab = () => {
    if (!aiRef.current) return;
    const newTabId = `tab-${Date.now()}`;
    const newTab: Tab = {
      id: newTabId,
      label: 'New Chat',
      icon: <SettingsIcon className="w-5 h-5" />,
      history: [],
      aiPersona: {
        id: 'assistant-' + Date.now(),
        name: 'New Assistant',
        avatar: <AIAvatarIcon />,
        description: 'A helpful AI assistant',
        gradient: 'from-blue-500 to-purple-600',
        personality: 'friendly',
      },
      hasSelectedPersona: true,
    };
    
    const newChat = aiRef.current.chats.create({ model: 'gemini-2.5-flash' });
    setChatSessions(prev => ({ ...prev, [newTabId]: newChat }));
    setTabs(prevTabs => [...prevTabs, newTab]);
    setActiveTab(newTabId);
  };

  const closeTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    
    setTabs(prevTabs => {
      const tabIndex = prevTabs.findIndex((tab) => tab.id === tabId);
      const newTabs = prevTabs.filter((tab) => tab.id !== tabId);

      if (activeTab === tabId) {
        if (newTabs.length > 0) {
          const newActiveIndex = Math.max(0, tabIndex - 1);
          setActiveTab(newTabs[newActiveIndex].id);
        } else {
          setActiveTab('');
        }
      }
      return newTabs;
    });

    setChatSessions(prev => {
      const next = {...prev};
      delete next[tabId];
      return next;
    });
  };

  const handleSendMessage = async (tabId: string, message: string) => {
    const chat = chatSessions[tabId];
    if (!chat || !message.trim()) return;

    setIsLoading(true);

    const userMessage: Content = { role: 'user', parts: [{ text: message }] };
    
    const updatedTabsWithUserMessage = tabs.map(t =>
      t.id === tabId ? { ...t, history: [...t.history, userMessage] } : t
    );
    setTabs(updatedTabsWithUserMessage);

    try {
      const result = await chat.sendMessageStream({ message });
      
      setTabs(currentTabs =>
        currentTabs.map(t =>
          t.id === tabId ? { ...t, history: [...t.history, { role: 'model', parts: [{ text: '' }] }] } : t
        )
      );

      for await (const chunk of result) {
        const chunkText = chunk.text;
        setTabs(currentTabs =>
          currentTabs.map(t => {
            if (t.id === tabId) {
              const newHistory = [...t.history];
              if (newHistory.length > 0) {
                const lastMessage = newHistory[newHistory.length - 1];
                if(lastMessage.role === 'model') {
                    lastMessage.parts[0].text += chunkText;
                }
              }
              return { ...t, history: newHistory };
            }
            return t;
          })
        );
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Content = { role: 'model', parts: [{ text: "Sorry, I encountered an error. Please try again." }] };
       setTabs(currentTabs =>
        currentTabs.map(t => {
            if (t.id === tabId) {
              const newHistory = [...t.history];
              if(newHistory[newHistory.length - 1]?.parts[0]?.text === ''){
                newHistory[newHistory.length - 1] = errorMessage;
              } else {
                newHistory.push(errorMessage);
              }
              return { ...t, history: newHistory };
            }
            return t;
          })
        );
    } finally {
      setIsLoading(false);
    }
  };

  const activeTabData = tabs.find((t) => t.id === activeTab);

  return (
    <div className="w-full h-full flex flex-col font-sans shadow-lg rounded-lg overflow-hidden">
      <div className="chrome_tab_container">
        <div className="chrome_tab_list">
          <Reorder.Group
            as="div"
            axis="x"
            onReorder={setTabs}
            values={tabs}
            className="flex-grow flex"
          >
            <AnimatePresence initial={false}>
              {tabs.map((tab) => (
                  <Reorder.Item
                    as="div"
                    key={tab.id}
                    value={tab}
                    layout
                    onDragStart={() => setIsDragging(true)}
                    onDragEnd={() => setIsDragging(false)}
                    initial={{ opacity: 0, scaleY: 0.9, originY: 1 }}
                    animate={{ opacity: 1, scaleY: 1, originY: 1, transition: { duration: 0.2, ease: "easeOut" } }}
                    exit={{ opacity: 0, scaleY: 0.9, originY: 1, transition: { duration: 0.15, ease: "easeIn" } }}
                    className={`chrome_tab ${tab.id === activeTab ? 'active_tab' : ''}`}
                    whileDrag={{zIndex: 200}}
                  >
                      <div className="inner" onPointerDown={() => setActiveTab(tab.id)}>
                          <span className="border_left"></span>
                          <span className="border_right"></span>
                          <div className="icon">{tab.icon}</div>
                          <div className="text">{tab.label}</div>
                          <div className="remove_tab" onClick={(e) => closeTab(e, tab.id)}></div>
                      </div>
                  </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>
        </div>
        
        <div className="chrome_tab_settings" ref={dropdownRef}>
            <div className={`split_button ${isDragging ? 'dragging' : ''}`}>
                <div className="add_tab_part" title="New Tab" onClick={addTab}>
                    <div className="add_tab_icon"></div>
                </div>
                <div className="separator_part"></div>
                <div className="dropdown_part" title="Show all tabs" onClick={() => setIsDropdownOpen(prev => !prev)}>
                    <ChevronDownIcon className="chevron_icon" />
                </div>
            </div>

            <AnimatePresence>
                {isDropdownOpen && (
                <motion.ul
                    className="dropdown_menu"
                    initial={{ opacity: 0, scale: 0.95, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -5 }}
                    transition={{ duration: 0.1 }}
                >
                    {tabs.length > 0 ? tabs.map(tab => (
                    <li
                        key={tab.id}
                        onClick={() => {
                        setActiveTab(tab.id);
                        setIsDropdownOpen(false);
                        }}
                    >
                        <span className="icon">{tab.icon}</span>
                        <span className="text">{tab.label}</span>
                    </li>
                    )) : <li className="no_tabs_message">No open tabs</li>}
                </motion.ul>
                )}
            </AnimatePresence>
        </div>
      </div>

      <div className="flex-grow overflow-hidden relative bg-white">
          <AnimatePresence mode="wait">
            {activeTabData ? (
                 <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="w-full h-full"
                >
                    <Chat 
                        tab={activeTabData} 
                        isLoading={isLoading} 
                        onSendMessage={handleSendMessage} 
                    />
                </motion.div>
            ) : (
                <div className="flex items-center justify-center h-full text-slate-500 bg-white">
                    <p>No tabs open. Click the '+' to start a new chat.</p>
                </div>
            )}
          </AnimatePresence>
      </div>
    </div>
  );
};

export default ChromeTabs;
