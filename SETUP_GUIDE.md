# Talk2AI - Setup Guide

## ✅ Features Implemented

### 1. **AI Chat Integration**
- ✅ Streaming AI responses with typing effect
- ✅ Groq API integration (free, no limits)
- ✅ Fallback to pattern matching if API unavailable
- ✅ Multiple AI response patterns for different topics

### 2. **Message Features**
- ✅ Delete messages (user or AI)
- ✅ Edit user messages inline
- ✅ Auto-save to localStorage
- ✅ Typing indicator animation

### 3. **UI Improvements**
- ✅ Hover-to-reveal edit/delete buttons
- ✅ Message bubbles with proper styling
- ✅ Loading states
- ✅ Responsive design

---

## 🚀 Quick Start

### Step 1: Install Dependencies (if needed)
```bash
npm install
```

### Step 2: Run the App
```bash
npm start
```

Visit: `http://localhost:4200`

### Step 3: Login
- **Email:** `admin@talk2ai.com`
- **Password:** Any password with 6+ characters

---

## 🔑 Groq API Setup (Optional but Recommended)

### Get Free API Key:
1. Go to: https://console.groq.com
2. Sign up for free account
3. Create API key (free tier has no rate limits!)
4. Copy your API key

### Configure in App:
Edit `src/app/core/ai.service.ts` and replace:
```typescript
private groqApiKey = 'gsk_YOUR_GROQ_API_KEY';
```

With your actual key:
```typescript
private groqApiKey = 'gsk_xxxxxxxxxxxxxxxxxxxxxxxxx';
```

Or pass it dynamically in your app initialization:
```typescript
constructor(private aiService: AiService) {
  this.aiService.setGroqApiKey('your-key-here');
}
```

---

## 📚 AI Response Patterns

The AI will intelligently respond to these keywords:

### Greetings
- "bonjour", "salut", "hello", "hi", "hey"
- "comment ça va", "how are you"

### Angular & Web Dev
- "angular", "component", "service", "inject", "signal"
- "typescript", "ts", "type"
- "html", "template", "ngfor", "ngif"
- "css", "scss", "style", "flexbox", "grid"

### Project Help
- "help", "aide", "projet", "project", "feature"
- "bug", "error", "problème", "crash"

### General
- "thanks", "merci", "thank you"
- "ok", "yes", "oui", "yeah"
- "au revoir", "bye", "goodbye"

---

## 🎯 Features Usage

### Send a Message
1. Type in the input box at the bottom
2. Press Enter or click "Send"
3. Wait for AI response (streams character-by-character)

### Edit Your Message
1. Hover over your message (right side)
2. Click the ✏️ edit button
3. Modify the text
4. Click "Save" or "Cancel"

### Delete a Message
1. Hover over any message (left or right)
2. Click the 🗑️ delete button
3. Message is removed instantly

---

## 🔐 Authentication

### How Auth Works:
- **Login:** Email `admin@talk2ai.com` + password (6+ chars)
- **Token:** Stored in localStorage
- **Guard:** AuthGuard protects `/conversations` and `/chat/:id` routes
- **Auto-block:** After 5 failed attempts, blocked for 30 seconds

### Files Involved:
- `src/app/core/auth.service.ts` - Login logic
- `src/app/core/auth.guard.ts` - Route protection
- `src/app/auth/login.component.ts` - UI

---

## 📁 Project Structure

```
src/app/
├── auth/                    # Authentication components
│   ├── login.component.ts
│   ├── login.component.html
│   └── login.component.scss
├── chat/                    # Chat feature
│   ├── chat.component.ts    # Main chat logic + edit/delete
│   ├── chat.component.html  # Chat UI with action buttons
│   └── chat.component.scss  # Styling
├── conversations/           # Conversation management
├── core/                    # Services
│   ├── ai.service.ts        # AI with Groq API
│   ├── auth.service.ts      # Authentication
│   ├── conversation.service.ts # Data management
│   └── auth.guard.ts        # Route guard
├── dashboard/              # Dashboard (if needed)
└── app.routes.ts           # Routing configuration
```

---

## 🛠️ Customization

### Add More AI Patterns

Edit `src/app/core/ai.service.ts`:

```typescript
private patterns = [
  { match: /your-keyword/i, reply: "Your response here" },
  // Add more patterns...
];
```

### Change Colors/Styling

Edit `src/app/chat/chat.component.scss`:

```scss
.user .bubble {
  background: #007bff;  // Change this color
  color: white;
}

.ai .bubble {
  background: #eaeaea;  // Or this color
  color: #333;
}
```

### Modify AI System Prompt

Edit the system message in `ai.service.ts`:

```typescript
{ 
  role: 'system', 
  content: 'Your custom prompt here' 
}
```

---

## 🐛 Troubleshooting

### App keeps redirecting to /login
- Clear localStorage: `localStorage.clear()`
- Refresh the page
- Check browser console for errors

### AI not responding
- Check if Groq API key is set correctly
- Verify API key is not expired
- Check browser console for HTTP errors
- Fallback to pattern matching will activate automatically

### Messages not saving
- Check if localStorage is enabled in browser
- Check browser dev tools → Storage → LocalStorage

### Build errors
- Run `npm install` to install dependencies
- Delete `node_modules` folder and reinstall
- Clear Angular cache: `npm cache clean --force`

---

## 📊 Available AI Models (Groq)

If you want to use different models, edit `ai.service.ts`:

```typescript
model: 'mixtral-8x7b-32768',  // Fast, free
// Or try:
// model: 'llama-3-70b-versatile',
// model: 'gemma-7b-it',
```

See: https://console.groq.com/docs/models

---

## 💡 Tips

1. **Free API:** Groq has no rate limits for free tier - perfect for development!
2. **Offline Mode:** App works offline with pattern matching fallback
3. **Mobile Friendly:** Responsive design works on phones/tablets
4. **Storage:** All conversations saved locally (no server needed)
5. **Edit Anywhere:** Can edit both user and AI messages for clarity

---

## 🚀 Next Steps

Want to enhance further?

- Add voice input/output
- Integrate with OpenAI/Claude API
- Add conversation export (PDF/JSON)
- Multi-user support with backend
- Dark mode toggle
- Message formatting (markdown, code highlighting)
- File upload support

---

## 📝 License

MIT License - Feel free to use for any purpose!

---

## 🤝 Support

Need help? Check:
1. Browser console (F12) for errors
2. This README for common issues
3. Code comments in service files
4. Angular documentation: https://angular.io

Enjoy talking to AI! 🚀
