import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { GoogleGenAI } from '@google/genai';

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize Gemini AI
  const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY || '');

  // Chat API endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history, model = 'gemini-2.5-flash' } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'Gemini API key not configured' });
      }

      const chat = genAI.chats.create({
        model,
        history: history || []
      });

      const result = await chat.sendMessage(message);
      const response = await result.response;
      
      res.json({ 
        message: response.text(),
        history: chat.history
      });
    } catch (error) {
      console.error('Chat API error:', error);
      res.status(500).json({ error: 'Failed to process chat message' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
