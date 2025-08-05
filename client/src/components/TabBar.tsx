import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

interface TabBarTab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface TabBarProps {
  tabs: TabBarTab[];
  activeTabId: string;
  onTabSelect: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onTabReorder: (newTabs: TabBarTab[]) => void;
  onAddTab: () => void;
  className?: string;
}

export const TabBar = ({
  tabs,
  activeTabId,
  onTabSelect,
  onTabClose,
  onTabReorder,
  onAddTab,
  className = ""
}: TabBarProps) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    onTabClose(tabId);
  };

  return (
    <div className={`chrome_tab_container ${className}`}>
      <div className="chrome_tab_list">
        <Reorder.Group
          as="div"
          axis="x"
          onReorder={onTabReorder}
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
                className={`chrome_tab ${tab.id === activeTabId ? 'active_tab' : ''}`}
                whileDrag={{ zIndex: 200 }}
              >
                <div className="inner" onPointerDown={() => onTabSelect(tab.id)}>
                  <span className="border_left"></span>
                  <span className="border_right"></span>
                  <div className="icon">{tab.icon}</div>
                  <div className="text">{tab.label}</div>
                  <div className="remove_tab" onClick={(e) => handleCloseTab(e, tab.id)}></div>
                </div>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
      </div>
      
      <div className="chrome_tab_settings" ref={dropdownRef}>
        <div className={`split_button ${isDragging ? 'dragging' : ''}`}>
          <div className="add_tab_part" title="New Tab" onClick={onAddTab}>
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
                    onTabSelect(tab.id);
                    setIsDropdownOpen(false);
                  }}
                >
                  <span className="icon">{tab.icon}</span>
                  <span className="text">{tab.label}</span>
                </li>
              )) : (
                <li className="no_tabs_message">No open tabs</li>
              )}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};