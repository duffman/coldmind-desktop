export interface Content {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface AIPersona {
  id: string;
  name: string;
  avatar: React.ReactNode;
  description: string;
  gradient: string;
  personality: string;
}

export interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
  history: Content[];
  aiPersona: AIPersona | null;
  hasSelectedPersona: boolean;
}

// Simple tab interface for the TabBar component
export interface TabBarTab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export type BubbleVariant = 'blue' | 'green' | 'white' | 'pink' | 'yellow' | 'red' | 'rainbow';
