export interface Content {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface AIPersona {
  name: string;
  avatar: React.ReactNode;
}

export interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
  history: Content[];
  aiPersona: AIPersona;
}

// Simple tab interface for the TabBar component
export interface TabBarTab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export type BubbleVariant = 'blue' | 'green' | 'white' | 'pink' | 'yellow' | 'red' | 'rainbow';
