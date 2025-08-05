import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TabBar } from './TabBar';
import { Chat } from './Chat';
import PersonaSelector, { type Persona } from './PersonaSelector';
import { TabBarTab, Tab, Content, AIPersona } from '../types';
import { MessageSquare } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

// Types for Gemini AI integration
interface GeminiContent {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface GeminiChat {
  sendMessageStream: (request: { message: string }) => AsyncGenerator<{ text: string }, void, unknown>;
}

interface GeminiAI {
  chats: {
    create: (config: { model: string; history?: GeminiContent[] }) => GeminiChat;
  };
}

// Create initial empty tab
const createNewTab = (id: string = `tab-${Date.now()}`): Tab => ({
  id,
  label: 'New Chat',
  icon: <MessageSquare className="w-4 h-4" />,
  history: [],
  aiPersona: null,
  hasSelectedPersona: false,
});

export const ChatInterface = () => {
  const [tabs, setTabs] = useState<Tab[]>([createNewTab('tab-1')]);
  const [activeTab, setActiveTab] = useState<string>('tab-1');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSessions, setChatSessions] = useState<Record<string, GeminiChat>>({});
  const aiRef = useRef<GeminiAI | null>(null);

  // Initialize Google Gemini AI
  useEffect(() => {
    const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
    if (API_KEY) {
      try {
        aiRef.current = new GoogleGenAI({ apiKey: API_KEY }) as unknown as GeminiAI;
      } catch (error) {
        console.error('Failed to initialize Gemini AI:', error);
      }
    } else {
      console.error('API_KEY is not set. Please provide a valid Gemini API key.');
    }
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


  };

  const handleTabReorder = (newTabBarTabs: TabBarTab[]) => {
    // Reconstruct full tabs maintaining the original data
    const newTabs = newTabBarTabs.map(tabBarTab => 
      tabs.find(tab => tab.id === tabBarTab.id)!
    );
    setTabs(newTabs);
  };

  const handleAddTab = () => {
    const newTab = createNewTab();
    setTabs(prevTabs => [...prevTabs, newTab]);
    setActiveTab(newTab.id);
  };

  const handlePersonaSelect = (tabId: string, persona: Persona) => {
    const aiPersona: AIPersona = {
      id: persona.id,
      name: persona.name,
      avatar: persona.icon,
      description: persona.description,
      gradient: persona.gradient,
      personality: persona.personality,
    };

    setTabs(prevTabs => prevTabs.map(tab => 
      tab.id === tabId 
        ? { 
            ...tab, 
            aiPersona, 
            hasSelectedPersona: true,
            label: persona.name,
            history: [{
              role: 'model',
              parts: [{ text: `Hello! I'm your ${persona.name}. ${persona.description}. How can I assist you today?` }]
            }]
          }
        : tab
    ));

    // Create chat session for this tab
    if (aiRef.current) {
      const initialHistory: GeminiContent[] = [{
        role: 'model',
        parts: [{ text: `Hello! I'm your ${persona.name}. ${persona.description}. How can I assist you today?` }]
      }];
      
      const newSession = aiRef.current.chats.create({
        model: 'gemini-2.5-flash',
        history: initialHistory
      });
      setChatSessions(prev => ({ ...prev, [tabId]: newSession }));
    }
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
                {activeTabData.hasSelectedPersona ? (
                  <Chat 
                      tab={activeTabData} 
                      isLoading={isLoading} 
                      onSendMessage={handleSendMessage} 
                  />
                ) : (
                  <PersonaSelector 
                      onPersonaSelect={(persona) => handlePersonaSelect(activeTabData.id, persona)}
                  />
                )}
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