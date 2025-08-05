# TabBar Component

The `TabBar` component is a Chrome-style tabbed interface that provides UI functionality without any AI integration. It's extracted from the original `ChromeTabs` component to be a reusable, standalone tab management system.

## Features

- Chrome-style tab appearance with animated transitions
- Drag-and-drop tab reordering
- Tab closing functionality
- "Add new tab" button
- Dropdown menu showing all tabs
- Responsive design
- Fully customizable through props

## Usage

```tsx
import { TabBar } from './components/TabBar';
import { TabBarTab } from './types';

const MyComponent = () => {
  const [tabs, setTabs] = useState<TabBarTab[]>([
    {
      id: 'tab-1',
      label: 'First Tab',
      icon: <SomeIcon className="w-5 h-5" />,
    }
  ]);
  
  const [activeTabId, setActiveTabId] = useState('tab-1');

  return (
    <TabBar
      tabs={tabs}
      activeTabId={activeTabId}
      onTabSelect={(tabId) => setActiveTabId(tabId)}
      onTabClose={(tabId) => handleTabClose(tabId)}
      onTabReorder={(newTabs) => setTabs(newTabs)}
      onAddTab={() => handleAddTab()}
    />
  );
};
```

## Props

- `tabs`: Array of `TabBarTab` objects
- `activeTabId`: ID of the currently active tab
- `onTabSelect`: Callback when a tab is selected
- `onTabClose`: Callback when a tab is closed
- `onTabReorder`: Callback when tabs are reordered
- `onAddTab`: Callback when the add tab button is clicked
- `className`: Optional CSS class name

## Tab Object Structure

```tsx
interface TabBarTab {
  id: string;
  label: string;
  icon: React.ReactNode;
}
```

## Demo

See `TabBarDemo.tsx` for a complete working example showing how to integrate the TabBar component with state management.

## Styling

The component uses CSS classes defined in `index.css` with the `chrome_tab_*` prefix. All styling is contained in the CSS file and doesn't require additional setup.