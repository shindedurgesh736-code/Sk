/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ultron';
  text: string;
  timestamp: number;
  source?: 'offline' | 'gemini';
  intent?: string;
  category?: 'general' | 'code' | 'device' | 'system';
}

const STORAGE_KEY = 'ultron_chat_history';

export class ChatStorageService {
  private messages: ChatMessage[] = [];

  constructor() {
    this.loadMessages();
  }

  private loadMessages() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.messages = JSON.parse(stored);
      } else {
        // Initial welcome message from Ultron
        this.messages = [
          {
            id: 'welcome-001',
            sender: 'ultron',
            text: 'I am ULTRON. Your personal neural intelligence system. Ready for your command.',
            timestamp: Date.now(),
            source: 'offline',
            category: 'system',
          },
        ];
        this.saveMessages();
      }
    } catch {
      this.messages = [];
    }
  }

  private saveMessages() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.messages));
    } catch {
      // ignore
    }
  }

  public getMessages(): ChatMessage[] {
    return [...this.messages];
  }

  public addMessage(message: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage {
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      ...message,
    };
    this.messages.push(newMessage);
    this.saveMessages();
    return newMessage;
  }

  public clearMessages() {
    this.messages = [
      {
        id: `welcome-${Date.now()}`,
        sender: 'ultron',
        text: 'Neural registers cleared. ULTRON AI is online and standing by.',
        timestamp: Date.now(),
        source: 'offline',
        category: 'system',
      },
    ];
    this.saveMessages();
  }

  public deleteMessage(id: string) {
    this.messages = this.messages.filter(m => m.id !== id);
    this.saveMessages();
  }
}

export const chatStorage = new ChatStorageService();
