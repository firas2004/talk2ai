# Code Examples & Customization Guide

## 🎯 Quick Examples

### 1. Add More AI Patterns

**Location:** `src/app/core/ai.service.ts`

```typescript
private patterns = [
  // Add your custom patterns here:
  { 
    match: /\b(hello|hi|hey|bonjour|salut)\b/i, 
    reply: "Bonjour ! Comment puis-je t'aider ? 👋" 
  },
  { 
    match: /\b(ai|machine learning|ml)\b/i, 
    reply: "L'AI et ML c'est fascinant ! Tu veux connaître les bases ?" 
  },
  { 
    match: /\b(database|sql|mongo)\b/i, 
    reply: "Besoin d'aide avec les bases de données ?" 
  },
  // Pattern syntax:
  // match: /regex pattern/flags
  // reply: "Your response here"
];
```

**Pattern Syntax Tips:**
```typescript
// Match any case
{ match: /hello/i, reply: "Hello!" }

// Match multiple words
{ match: /hello|hi|hey/i, reply: "Hi there!" }

// Match word boundaries
{ match: /\b(hello|hi)\b/i, reply: "Hi!" }

// Match special characters
{ match: /\?|quoi|why/i, reply: "Good question!" }
```

---

### 2. Customize AI System Prompt

**Location:** `src/app/core/ai.service.ts` → `replyWithGroq()` method

```typescript
private async replyWithGroq(userText: string, callback: AiStreamCallback) {
  const response = await firstValueFrom(
    this.http.post<any>(this.groqUrl, {
      model: 'mixtral-8x7b-32768',
      messages: [
        {
          role: 'system',
          // 👇 CUSTOMIZE THIS:
          content: `Tu es un expert en développement Angular. 
                    Réponds toujours en français. 
                    Sois concis et fournis des exemples de code.
                    Ne dépasse pas 3 paragraphes.`
        },
        { role: 'user', content: userText }
      ],
      temperature: 0.7,      // 0 = deterministic, 1 = creative
      max_tokens: 1000       // Max response length
    }),
    // ... rest of code
  );
}
```

---

### 3. Change Message Bubble Colors

**Location:** `src/app/chat/chat.component.scss`

```scss
// User message (right side)
.user .bubble {
  background: #007bff;      // Blue
  color: white;
}

// AI message (left side)
.ai .bubble {
  background: #eaeaea;      // Light gray
  color: #333;              // Dark text
}

// Examples of colors:
// Primary colors: #007bff (blue), #28a745 (green), #dc3545 (red)
// Pastel: #e7f3ff, #e7ffe7, #ffe7e7
// Dark theme: #1a1a1a (bg), #ffffff (text)
```

---

### 4. Modify Button Styling

**Location:** `src/app/chat/chat.component.scss`

```scss
button {
  padding: 12px 20px;
  border: none;
  background: #333;                    // Button color
  color: white;                        // Text color
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #555;                  // Hover color
  }

  &:disabled {
    background: #aaa;
    cursor: not-allowed;
    opacity: 0.7;
  }
}

// Edit button (save)
.save-btn {
  background: #28a745;                 // Green
  &:hover { background: #218838; }
}

// Cancel button
.cancel-btn {
  background: #6c757d;                 // Gray
  &:hover { background: #5a6268; }
}

// Delete button
.delete-btn {
  background: #dc3545;                 // Red
  &:hover { background: #c82333; }
}
```

---

### 5. Add New Conversation Features

**Location:** `src/app/core/conversation.service.ts`

```typescript
// Add new method to service:
export class ConversationService {
  
  // ... existing code ...

  // Search messages
  searchMessages(convId: string, query: string): ChatMessage[] {
    const conv = this.getById(convId);
    if (!conv) return [];
    return conv.messages.filter(m => 
      m.text.toLowerCase().includes(query.toLowerCase())
    );
  }

  // Get message count
  getMessageCount(convId: string): number {
    return this.getById(convId)?.messages.length || 0;
  }

  // Clear conversation
  clearMessages(convId: string) {
    const updated = this.conversations().map(c =>
      c.id === convId ? { ...c, messages: [] } : c
    );
    this.conversations.set(updated);
    this.save();
  }

  // Export conversation as JSON
  exportAsJson(convId: string): string {
    const conv = this.getById(convId);
    return JSON.stringify(conv, null, 2);
  }

  // Get last N messages
  getLastMessages(convId: string, count: number): ChatMessage[] {
    const conv = this.getById(convId);
    if (!conv) return [];
    return conv.messages.slice(-count);
  }
}
```

---

### 6. Add Loading Animation

**Location:** `src/app/chat/chat.component.scss`

```scss
// Add this animation:
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

// Apply to typing indicator:
.typing {
  display: inline-block;
  animation: pulse 1s infinite;
  // Or:
  animation: bounce 1s infinite;
}

// Apply to loading button:
button:disabled {
  animation: pulse 1s infinite;
}
```

---

### 7. Add Keyboard Shortcuts

**Location:** `src/app/chat/chat.component.ts`

```typescript
export class ChatComponent {
  
  // ... existing code ...

  constructor() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.conversationId.set(id);
        const conv = this.convService.getById(id);
        this.messages.set(conv?.messages || []);
      }
    });

    // Add keyboard shortcuts
    this.setupKeyboardShortcuts();
  }

  private setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl+Enter to send message
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        this.sendMessage();
      }
      
      // Escape to cancel edit
      if (e.key === 'Escape') {
        this.cancelEdit();
      }
    });
  }
}
```

---

### 8. Add Timestamp Display

**Location:** `src/app/chat/chat.component.html`

```html
<div class="msg" [class.user]="msg.sender === 'user'" [class.ai]="msg.sender === 'ai'">
  <div class="bubble">
    {{ msg.text }}
  </div>
  <!-- Add this: -->
  <div class="timestamp">
    {{ msg.createdAt | date:'HH:mm' }}
  </div>
  <!-- Rest of code... -->
</div>
```

**Styling:**
```scss
.timestamp {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  white-space: nowrap;
}
```

---

### 9. Add Message Avatar/Icon

**Location:** `src/app/chat/chat.component.html`

```html
<div class="msg" [class.user]="msg.sender === 'user'" [class.ai]="msg.sender === 'ai'">
  <!-- Avatar -->
  <div class="avatar">
    {{ msg.sender === 'user' ? '👤' : '🤖' }}
  </div>
  
  <!-- Message -->
  <div class="bubble">
    {{ msg.text }}
  </div>
</div>
```

**Styling:**
```scss
.avatar {
  font-size: 24px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f0f0f0;
}
```

---

### 10. Add Typing Speed Control

**Location:** `src/app/core/ai.service.ts`

```typescript
// In replyWithGroq():
while (index < reply.length) {
  // Default: 30ms + random 0-70ms
  // Change to:
  const typingSpeed = 10;  // Faster
  const typingSpeed = 100; // Slower
  
  await new Promise(res => 
    setTimeout(res, typingSpeed + Math.random() * typingSpeed)
  );
  
  const chunk = reply.slice(index, index + speed);
  index += speed;
  callback(chunk, index >= reply.length);
}
```

---

### 11. Disable Edit Feature

To only allow deleting (not editing):

**Location:** `src/app/chat/chat.component.html`

```html
<!-- Remove the edit button: -->
<!-- <button (click)="startEdit(msg)" class="edit-btn">✏️</button> -->

<!-- Keep only delete: -->
<button (click)="deleteMessage(msg.id)" class="delete-btn">🗑️</button>
```

---

### 12. Add Confirmation Before Delete

**Location:** `src/app/chat/chat.component.ts`

```typescript
deleteMessage(msgId: string) {
  if (confirm('Are you sure you want to delete this message?')) {
    this.convService.deleteMessage(this.conversationId(), msgId);
    this.messages.set(this.messages().filter(m => m.id !== msgId));
  }
}
```

---

## 🎨 Color Themes

### Light Theme (Default)
```scss
// User message
background: #007bff;     // Blue
color: white;

// AI message
background: #eaeaea;     // Light gray
color: #333;             // Dark text
```

### Dark Theme
```scss
// User message
background: #1e90ff;     // Bright blue
color: white;

// AI message
background: #2a2a2a;     // Dark gray
color: #e0e0e0;          // Light text
```

### Professional Theme
```scss
// User message
background: #0066cc;     // Professional blue
color: white;

// AI message
background: #f5f5f5;     // Neutral gray
color: #1a1a1a;          // Deep gray
```

---

## 🔧 Environment Variables (Production)

Create `src/environment/environment.ts`:

```typescript
export const environment = {
  production: true,
  groqApiKey: process.env['GROQ_API_KEY'] || '',
  apiUrl: 'https://api.yourdomain.com',
  maxMessageLength: 1000,
  typingSpeed: 30,
};
```

Use in component:
```typescript
import { environment } from 'src/environment/environment';

// In ai.service.ts:
constructor(private http: HttpClient) {
  this.groqApiKey = environment.groqApiKey;
}
```

---

## 📚 Useful Links

- **Angular Signals:** https://angular.io/guide/signals
- **Groq API Docs:** https://console.groq.com/docs
- **RxJS firstValueFrom:** https://rxjs.dev/api/index/function/firstValueFrom
- **TypeScript Generics:** https://www.typescriptlang.org/docs/handbook/2/generics.html

---

## 💡 Pro Tips

1. **Test patterns locally** - Use browser console to test regex
2. **Use `ng serve --open`** - Auto-open browser
3. **Enable debug mode** - Add `console.log()` in services
4. **Test on mobile** - Use `ng serve --host 0.0.0.0`
5. **Check performance** - Use Chrome DevTools Lighthouse

---

**Happy Coding! 🚀**
