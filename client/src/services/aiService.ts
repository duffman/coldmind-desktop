import { GoogleGenAI } from '@google/genai';
import { Content } from '../types';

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

class AIService {
  private aiClient: GeminiAI | null = null;
  private chatSessions: Record<string, GeminiChat> = {};

  constructor() {
    this.initialize();
  }

  private initialize() {
    const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
    if (API_KEY) {
      try {
        this.aiClient = new GoogleGenAI({ apiKey: API_KEY }) as unknown as GeminiAI;
      } catch (error) {
        console.error('Failed to initialize Gemini AI:', error);
      }
    } else {
      console.error('API_KEY is not set. Please provide a valid Gemini API key.');
    }
  }

  createChatSession(tabId: string, history: Content[] = []): boolean {
    if (!this.aiClient) return false;

    try {
      // Convert our Content type to Gemini's Content type
      const geminiHistory: GeminiContent[] = history.map(content => ({
        role: content.role,
        parts: content.parts
      }));

      const newSession = this.aiClient.chats.create({
        model: 'gemini-2.5-flash',
        history: geminiHistory
      });

      this.chatSessions[tabId] = newSession;
      return true;
    } catch (error) {
      console.error('Failed to create chat session:', error);
      return false;
    }
  }

  async sendMessage(tabId: string, message: string): Promise<AsyncGenerator<{ text: string }, void, unknown> | null> {
    const chat = this.chatSessions[tabId];
    if (!chat || !message.trim()) return null;

    try {
      return await chat.sendMessageStream({ message });
    } catch (error) {
      console.error('Error sending message:', error);
      return null;
    }
  }

  removeChatSession(tabId: string) {
    delete this.chatSessions[tabId];
  }

  isInitialized(): boolean {
    return this.aiClient !== null;
  }
}

// Export singleton instance
export const aiService = new AIService();