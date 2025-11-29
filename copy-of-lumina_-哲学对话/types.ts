export enum Region {
  EAST = 'Eastern',
  WEST = 'Western',
  UNIVERSAL = 'Universal'
}

export interface Philosopher {
  id: string;
  name: string;
  title: string;
  region: Region;
  era: string;
  avatarUrl: string;
  color: string;
  quote: string;
  description: string;
  systemInstruction: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface ChatState {
  messages: Message[];
  isTyping: boolean;
  error: string | null;
}