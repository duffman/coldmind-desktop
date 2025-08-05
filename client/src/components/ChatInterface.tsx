import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TabBar } from './TabBar';
import { Chat } from './Chat';
import PersonaSelector, { type Persona } from './PersonaSelector';
import { TabBarTab, Tab, Content, AIPersona } from '../types';
import { MessageSquare } from 'lucide-react';
import { aiService } from '../services/aiService';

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
    // Remove AI session for closed tab
    aiService.removeChatSession(tabId);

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

    // Create chat session for this tab using AI service
    aiService.createChatSession(tabId, [{
      role: 'model',
      parts: [{ text: `Hello! I'm your ${persona.name}. ${persona.description}. How can I assist you today?` }]
    }]);
  };

  const handleSendMessage = async (tabId: string, message: string) => {
    if (!message.trim()) return;

    setIsLoading(true);

    const userMessage: Content = { role: 'user', parts: [{ text: message }] };
    
    // Add user message immediately
    setTabs(currentTabs =>
      currentTabs.map(t =>
        t.id === tabId ? { ...t, history: [...t.history, userMessage] } : t
      )
    );

    try {
      const result = await aiService.sendMessage(tabId, message);
      
      if (result) {
        // Add empty AI message that will be filled with streaming content
        setTabs(currentTabs =>
          currentTabs.map(t =>
            t.id === tabId ? { ...t, history: [...t.history, { role: 'model', parts: [{ text: '' }] }] } : t
          )
        );

        // Process streaming response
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
      } else {
        // Fallback error message
        const errorMessage: Content = { role: 'model', parts: [{ text: "Sorry, I couldn't process your message. Please make sure the API key is set correctly." }] };
        setTabs(currentTabs =>
          currentTabs.map(t =>
            t.id === tabId ? { ...t, history: [...t.history, errorMessage] } : t
          )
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