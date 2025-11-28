import { Injectable, signal, inject } from '@angular/core';
import { BrowserStorageService } from './browser-storage.service';
import { v4 as uuidv4 } from 'uuid';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  name: string;
  folder: string;
  createdAt: string;
  messages: ChatMessage[];
  ownerEmail?: string;
}

@Injectable({ providedIn: 'root' })
export class ConversationService {

  private storage = inject(BrowserStorageService);
  private key = 'talk2ai_conversations';

  conversations = signal<Conversation[]>([]);
  // Track per-conversation loading state so streaming in one convo doesn't block others
  loading = signal<Record<string, boolean>>({});

  constructor() {
    this.load();
  }

  private load() {
    const raw = this.storage.getItem(this.key);
    this.conversations.set(raw ? JSON.parse(raw) : []);
  }

  private save() {
    this.storage.setItem(this.key, JSON.stringify(this.conversations()));
  }

  list() {
    return this.conversations();
  }

  getById(id: string) {
    return this.conversations().find(c => c.id === id) || null;
  }

  setLoading(convId: string, value: boolean) {
    const cur = { ...this.loading() };
    if (value) {
      cur[convId] = true;
    } else {
      delete cur[convId];
    }
    this.loading.set(cur);
  }

  isLoading(convId: string) {
    return !!this.loading()[convId];
  }

  create(name: string, folder = 'personal', ownerEmail?: string) {
    const conv: Conversation = {
      id: uuidv4(),
      name,
      folder,
      createdAt: new Date().toISOString(),
      messages: []
      , ownerEmail
    };
    this.conversations.set([conv, ...this.conversations()]);
    this.save();
    return conv;
  }

  addMessage(convId: string, msg: ChatMessage) {
    const updated = this.conversations().map(c =>
      c.id === convId ? { ...c, messages: [...c.messages, msg] } : c
    );
    this.conversations.set(updated);
    this.save();
  }

  deleteMessage(convId: string, msgId: string) {
    const updated = this.conversations().map(c =>
      c.id === convId 
        ? { ...c, messages: c.messages.filter(m => m.id !== msgId) } 
        : c
    );
    this.conversations.set(updated);
    this.save();
  }

  editMessage(convId: string, msgId: string, newText: string) {
    const updated = this.conversations().map(c =>
      c.id === convId 
        ? { 
            ...c, 
            messages: c.messages.map(m => 
              m.id === msgId ? { ...m, text: newText } : m
            ) 
          } 
        : c
    );
    this.conversations.set(updated);
    this.save();
  }

  delete(id: string) {
  const updated = this.conversations().filter(c => c.id !== id);
  this.conversations.set(updated);
  this.save();
}

}
