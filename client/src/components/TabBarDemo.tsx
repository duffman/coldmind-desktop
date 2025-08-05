import React, { useState } from 'react';
import { TabBar } from './TabBar';
import { TabBarTab } from '../types';
import { SettingsIcon } from './icons/SettingsIcon';
import { AIAvatarIcon } from './icons/AIAvatarIcon';

export const TabBarDemo = () => {
  const [tabs, setTabs] = useState<TabBarTab[]>([
    {
      id: 'tab-1',
      label: 'First Tab',
      icon: React.createElement(SettingsIcon, { className: "w-5 h-5" }),
    },
    {
      id: 'tab-2',
      label: 'Second Tab',
      icon: React.createElement(AIAvatarIcon, { className: "w-5 h-5" }),
    },
    {
      id: 'tab-3',
      label: 'Third Tab',
      icon: React.createElement(SettingsIcon, { className: "w-5 h-5" }),
    },
  ]);

  const [activeTabId, setActiveTabId] = useState('tab-1');

  const handleTabSelect = (tabId: string) => {
    setActiveTabId(tabId);
  };

  const handleTabClose = (tabId: string) => {
    const newTabs = tabs.filter(tab => tab.id !== tabId);
    setTabs(newTabs);
    
    // If we closed the active tab, select a new one
    if (activeTabId === tabId && newTabs.length > 0) {
      const closedIndex = tabs.findIndex(tab => tab.id === tabId);
      const newActiveIndex = Math.max(0, closedIndex - 1);
      setActiveTabId(newTabs[newActiveIndex].id);
    } else if (newTabs.length === 0) {
      setActiveTabId('');
    }
  };

  const handleTabReorder = (newTabs: TabBarTab[]) => {
    setTabs(newTabs);
  };

  const handleAddTab = () => {
    const newTabId = `tab-${Date.now()}`;
    const newTab: TabBarTab = {
      id: newTabId,
      label: 'New Tab',
      icon: React.createElement(SettingsIcon, { className: "w-5 h-5" }),
    };
    setTabs(prevTabs => [...prevTabs, newTab]);
    setActiveTabId(newTabId);
  };

  const activeTab = tabs.find(tab => tab.id === activeTabId);

  return (
    <div className="w-full h-full flex flex-col font-sans shadow-lg rounded-lg overflow-hidden">
      <TabBar
        tabs={tabs}
        activeTabId={activeTabId}
        onTabSelect={handleTabSelect}
        onTabClose={handleTabClose}
        onTabReorder={handleTabReorder}
        onAddTab={handleAddTab}
      />
      
      <div className="flex-grow flex items-center justify-center bg-white">
        {activeTab ? (
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Content for {activeTab.label}</h2>
            <p className="text-gray-600">Tab ID: {activeTab.id}</p>
            <p className="text-sm text-gray-500 mt-2">
              This is where your tab content would go.
            </p>
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <p>No tabs open. Click the '+' to add a new tab.</p>
          </div>
        )}
      </div>
    </div>
  );
};