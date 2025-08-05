import React from 'react';
import { Tab } from '../types';
import { SettingsIcon } from '../components/icons/SettingsIcon';
import { AIAvatarIcon } from '../components/icons/AIAvatarIcon';

export const INITIAL_TABS: Tab[] = [
  {
    id: 'tab-1',
    label: 'AI Assistant',
    icon: React.createElement(SettingsIcon, { className: "w-5 h-5" }),
    history: [
      {
        role: 'model',
        parts: [{ text: "Hello! I'm your AI assistant. I can help you with coding, writing, analysis, and much more. What would you like to work on today?" }]
      }
    ],
    aiPersona: {
      name: 'AI Assistant',
      avatar: React.createElement(AIAvatarIcon),
    },
  },
  {
    id: 'tab-2',
    label: 'Code Helper',
    icon: React.createElement(SettingsIcon, { className: "w-5 h-5" }),
    history: [
      {
        role: 'model',
        parts: [{ text: "Hi there! I'm your coding assistant. I can help you with programming problems, code reviews, debugging, and best practices. What coding challenge can I help you with?" }]
      }
    ],
    aiPersona: {
      name: 'Code Helper',
      avatar: React.createElement(AIAvatarIcon),
    },
  },
  {
    id: 'tab-3',
    label: 'Creative Writer',
    icon: React.createElement(SettingsIcon, { className: "w-5 h-5" }),
    history: [
      {
        role: 'model',
        parts: [{ text: "Welcome! I'm your creative writing assistant. I can help you brainstorm ideas, improve your writing, create stories, and polish your prose. What would you like to create today?" }]
      }
    ],
    aiPersona: {
      name: 'Creative Writer',
      avatar: React.createElement(AIAvatarIcon),
    },
  },
];
