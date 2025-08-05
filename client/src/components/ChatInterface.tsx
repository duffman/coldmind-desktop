import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from '@google/genai';
import type { Chat as GeminiChat, Content as GeminiContent } from '@google/genai';
import { TabBar } from './TabBar';
import { Chat } from './Chat';
import { TabBarTab, Tab, Content } from '../types';
import { INITIAL_TABS } from '../constants';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

export const ChatInterface = () => {
  const [tabs, setTabs] = useState<Tab[]>(INITIAL_TABS);
  const [activeTab, setActiveTab] = useState<string>(tabs[0]?.id || '');
  const [chatSessions, setChatSessions] = useState<Record<string, GeminiChat>>({});
  const [isLoading, setIsLoading] = useState(false);
  const aiRef = useRef<GoogleGenAI | null>(null);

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

  // Convert Tab[] to TabBarTab[] for the TabBar component
  const tabBarTabs: TabBarTab[] = tabs.map(tab => ({
    id: tab.id,
    label: tab.label,
    icon: tab.icon
  }));

  const handleTabSelect = (tabId: string) => {
    setActiveTab(tabId);
  };

  const handleTabClose = (tabId: string) => {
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

  const handleTabReorder = (newTabBarTabs: TabBarTab[]) => {
    // Reconstruct full tabs maintaining the original data
    const newTabs = newTabBarTabs.map(tabBarTab => 
      tabs.find(tab => tab.id === tabBarTab.id)!
    );
    setTabs(newTabs);
  };

  const handleAddTab = () => {
    if (!aiRef.current) return;
    const newTabId = `tab-${Date.now()}`;
    const newTab: Tab = {
      id: newTabId,
      label: 'New Chat',
      icon: React.createElement('div', { className: "w-5 h-5 bg-gray-400 rounded" }),
      history: [],
      aiPersona: {
        name: 'New Assistant',
        avatar: React.createElement('div', { className: "w-4 h-4 bg-blue-400 rounded" }),
      },
    };
    
    const newChat = aiRef.current.chats.create({ model: 'gemini-2.5-flash' });
    setChatSessions(prev => ({ ...prev, [newTabId]: newChat }));
    setTabs(prevTabs => [...prevTabs, newTab]);
    setActiveTab(newTabId);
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
      <TabBar
        tabs={tabBarTabs}
        activeTabId={activeTab}
        onTabSelect={handleTabSelect}
        onTabClose={handleTabClose}
        onTabReorder={handleTabReorder}
        onAddTab={handleAddTab}
      />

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