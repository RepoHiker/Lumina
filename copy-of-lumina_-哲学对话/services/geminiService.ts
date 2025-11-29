import { GoogleGenAI, Chat, Content } from "@google/genai";
import { Philosopher, Message } from "../types";

// Ensure API key is present; normally handled by env check, but good to be safe.
const apiKey = process.env.API_KEY || '';

class GeminiService {
  private ai: GoogleGenAI;
  private model: string = 'gemini-3-pro-preview'; // Using Pro for complex philosophical reasoning

  constructor() {
    this.ai = new GoogleGenAI({ apiKey });
  }

  public createChat(philosopher: Philosopher, history: Message[] = []): Chat {
    // Convert app Message format to Gemini Content format
    // We filter out empty messages or initial greetings if they shouldn't be part of the context context
    // But usually, passing the full conversation history is fine.
    // Note: The system instruction is handled via config, so we don't need to inject it here.
    
    const formattedHistory: Content[] = history
      .filter(msg => msg.text.trim() !== '') // Remove empty placeholders
      .map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));

    return this.ai.chats.create({
      model: this.model,
      config: {
        systemInstruction: philosopher.systemInstruction,
        temperature: 0.7, // Balanced for creativity and coherence
        topK: 40,
        topP: 0.95,
      },
      history: formattedHistory
    });
  }
}

export const geminiService = new GeminiService();