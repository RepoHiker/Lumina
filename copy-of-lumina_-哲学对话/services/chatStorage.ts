import { Message } from '../types';

const STORAGE_PREFIX = 'lumina_chat_';

export const saveHistory = (philosopherId: string, messages: Message[]): void => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${philosopherId}`, JSON.stringify(messages));
  } catch (error) {
    console.error('Failed to save chat history:', error);
  }
};

export const loadHistory = (philosopherId: string): Message[] => {
  try {
    const data = localStorage.getItem(`${STORAGE_PREFIX}${philosopherId}`);
    if (!data) return [];

    const parsed = JSON.parse(data);
    
    // Restore Date objects from strings
    return parsed.map((msg: any) => ({
      ...msg,
      timestamp: new Date(msg.timestamp)
    }));
  } catch (error) {
    console.error('Failed to load chat history:', error);
    return [];
  }
};

export const clearHistory = (philosopherId: string): void => {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${philosopherId}`);
  } catch (error) {
    console.error('Failed to clear chat history:', error);
  }
};