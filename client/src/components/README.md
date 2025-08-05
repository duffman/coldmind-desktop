# Chat Interface Components

This project provides a modular chat interface system with Chrome-style tabs and animated gradient chat bubbles. Components are properly separated for maximum reusability.

## Components Overview

### 1. ChatInterface (Main Orchestrator)
The primary component that combines TabBar and Chat components with AI integration.

```tsx
import { ChatInterface } from './components/ChatInterface';

<ChatInterface />
```

**Features:**
- Manages AI chat sessions with Google Gemini
- Coordinates tab and chat state
- Handles message routing between tabs

### 2. TabBar (Chrome-style Tabs)
Standalone tab interface without AI dependencies.

```tsx
import { TabBar } from './components/TabBar';
import { TabBarTab } from './types';

<TabBar
  tabs={tabs}
  activeTabId={activeTabId}
  onTabSelect={(tabId) => setActiveTabId(tabId)}
  onTabClose={(tabId) => handleTabClose(tabId)}
  onTabReorder={(newTabs) => setTabs(newTabs)}
  onAddTab={() => handleAddTab()}
/>
```

**Features:**
- Drag-and-drop tab reordering
- Tab closing functionality
- Add new tab button
- Dropdown menu showing all tabs
- Chrome-style appearance with animated transitions

### 3. Chat (Chat Interface)
Complete chat interface with input fields and message display.

```tsx
import { Chat } from './components/Chat';

<Chat 
  tab={activeTabData} 
  isLoading={isLoading} 
  onSendMessage={handleSendMessage} 
/>
```

**Features:**
- Auto-growing textarea with character limits
- Chat bubble rendering with animated gradients
- Message input controls (send, emoji, file, voice)
- Real-time typing indicators
- Bubble style selector

### 4. ChatBubble (Individual Messages)
Animated chat message bubbles with multiple gradient variants.

```tsx
import { ChatBubble } from './components/ChatBubble';

<ChatBubble
  message={message}
  timestamp={timestamp}
  variant="green"
  isUser={false}
  avatar={<AvatarIcon />}
/>
```

**Features:**
- Multiple gradient variants (blue, green, pink, yellow, red, rainbow, white)
- Hover animations and 3D shadow effects
- Interactive dropdown menus (copy, branch, report)
- Code formatting support
- Responsive design

### 5. AutoGrowTextarea (Smart Input)
Expanding text input component with keyboard shortcuts.

```tsx
import { AutoGrowTextarea } from './components/AutoGrowTextarea';

<AutoGrowTextarea
  value={message}
  onChange={setMessage}
  onKeyDown={handleKeyDown}
  placeholder="Type your message..."
  maxLength={2000}
/>
```

**Features:**
- Automatic height adjustment based on content
- Character limit enforcement
- Keyboard shortcuts (Enter to send, Shift+Enter for new line)
- Focus/blur methods via ref

## Type Definitions

```tsx
interface TabBarTab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface Tab extends TabBarTab {
  history: Content[];
  aiPersona: AIPersona;
}

interface Content {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface AIPersona {
  name: string;
  avatar: React.ReactNode;
}

type BubbleVariant = 'blue' | 'green' | 'white' | 'pink' | 'yellow' | 'red' | 'rainbow';
```

## Styling System

All components use CSS classes defined in `index.css`:

- **Chrome Tabs**: `chrome_tab_*` prefix classes
- **Chat Bubbles**: `bubble-gradient-*` classes for different colors
- **Animations**: Framer Motion for smooth transitions
- **Typography**: Tailwind CSS utilities

## Setup Requirements

1. **Dependencies**: Framer Motion, Google Gemini AI, Lucide React
2. **Environment**: `VITE_GEMINI_API_KEY` for AI functionality
3. **Styling**: Tailwind CSS with custom gradient definitions

## Example Integration

```tsx
// Simple tab interface only
<TabBar tabs={tabs} activeTabId={active} {...handlers} />

// Complete chat interface with AI
<ChatInterface />

// Custom chat with your own data
<Chat tab={customTab} isLoading={false} onSendMessage={handler} />
```