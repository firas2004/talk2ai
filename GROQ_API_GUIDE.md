# 🤖 Groq API Models & Configuration

## Free API Overview

**Groq Console:** https://console.groq.com

### Why Groq?
- ✅ **Completely Free** - No rate limits on free tier
- ✅ **Ultra Fast** - 20+ tokens per second
- ✅ **Enterprise Grade** - Mixtral, Llama, Gemma models
- ✅ **Easy Setup** - Just get API key and start
- ✅ **Reliable** - 99.9% uptime

---

## 📊 Available Models

### 1. **Mixtral 8x7B** (Recommended)
- **Model ID:** `mixtral-8x7b-32768`
- **Speed:** Ultra-fast (20+ tokens/sec)
- **Quality:** Excellent general purpose
- **Context:** 32k tokens
- **Cost:** FREE
- **Best For:** Most use cases, balanced speed/quality

```typescript
model: 'mixtral-8x7b-32768'
```

### 2. **Llama 3 70B**
- **Model ID:** `llama-3-70b-versatile`
- **Speed:** Very fast (18+ tokens/sec)
- **Quality:** Very high (most capable)
- **Context:** 8k tokens
- **Cost:** FREE
- **Best For:** Complex reasoning, detailed responses

```typescript
model: 'llama-3-70b-versatile'
```

### 3. **Gemma 7B**
- **Model ID:** `gemma-7b-it`
- **Speed:** Fastest (25+ tokens/sec)
- **Quality:** Good for simple tasks
- **Context:** 8k tokens
- **Cost:** FREE
- **Best For:** Quick responses, lightweight tasks

```typescript
model: 'gemma-7b-it'
```

---

## 🔑 Getting Your API Key

### Step 1: Sign Up
1. Go to: https://console.groq.com
2. Sign up with email (free account)
3. Verify email

### Step 2: Create API Key
1. Go to "API Keys" section
2. Click "Create New API Key"
3. Copy your key (starts with `gsk_`)

### Step 3: Use in App
Edit `src/app/core/ai.service.ts`:

```typescript
private groqApiKey = 'gsk_xxxxxxxxxxxxxxxxxxxx';
```

Replace `xxxx...` with your actual key.

---

## 💻 Configuration Examples

### Basic Setup (Current Implementation)
```typescript
async replyWithGroq(userText: string, callback: AiStreamCallback) {
  const response = await firstValueFrom(
    this.http.post<any>(this.groqUrl, {
      model: 'mixtral-8x7b-32768',  // Fast & reliable
      messages: [
        {
          role: 'system',
          content: 'Tu es un assistant IA pour Talk2AI. Réponds en français.'
        },
        { role: 'user', content: userText }
      ],
      temperature: 0.7,   // Balanced creativity
      max_tokens: 1000    // Response length limit
    },
    { headers: { 'Authorization': `Bearer ${this.groqApiKey}` } })
  );
  // ... streaming logic
}
```

### Advanced Configuration
```typescript
const response = await firstValueFrom(
  this.http.post<any>(this.groqUrl, {
    model: 'llama-3-70b-versatile',
    messages: [...],
    
    // Parameters you can customize:
    temperature: 0.5,        // 0=deterministic, 1=creative (default: 0.7)
    top_p: 0.9,             // Nucleus sampling (default: 1)
    top_k: 40,              // Top-K sampling (default: null)
    max_tokens: 500,        // Max response length (default: 1024)
    frequency_penalty: 0,   // Reduce repetition (0 to 2)
    presence_penalty: 0,    // Reduce topic drift (0 to 2)
    
    // For streaming (optional):
    stream: false           // Currently false, true for streaming
  }),
  // ...
);
```

---

## 📈 Model Comparison

| Feature | Mixtral 8x7B | Llama 3 70B | Gemma 7B |
|---------|--------------|------------|----------|
| Speed | ⚡⚡⚡ Ultra | ⚡⚡ Very Fast | ⚡⚡⚡ Fastest |
| Quality | ⭐⭐⭐⭐ Excellent | ⭐⭐⭐⭐⭐ Best | ⭐⭐⭐ Good |
| Context | 32k | 8k | 8k |
| Cost | FREE | FREE | FREE |
| Best For | Balanced | Complex tasks | Quick replies |

---

## 🔄 Switching Models

To switch models, change one line in `ai.service.ts`:

```typescript
// Current (recommended)
model: 'mixtral-8x7b-32768',

// Or faster
model: 'gemma-7b-it',

// Or more intelligent
model: 'llama-3-70b-versatile',
```

---

## 📊 Temperature Settings

### What is Temperature?
- **0.0** = Always same answer (deterministic)
- **0.5** = Balanced, some variation
- **1.0** = Creative, unpredictable
- **>1.0** = Very random

### Examples:
```typescript
// For chat assistant (current)
temperature: 0.7,  // Friendly, varied responses

// For factual Q&A
temperature: 0.3,  // Consistent, accurate

// For creative writing
temperature: 0.9,  // Varied, imaginative

// For code generation
temperature: 0.1,  // Precise, consistent
```

---

## 🎯 System Prompts

Change the AI's personality by modifying the system message:

### Current (Help-focused)
```typescript
content: 'Tu es un assistant IA utile pour Talk2AI. ' +
         'Réponds en français. Sois concis et helpful.'
```

### Tech Expert
```typescript
content: `Tu es un expert en développement web avec 20 ans d'expérience.
          Fournis toujours des exemples de code.
          Explique les concepts complexes simplement.
          Réponds en français.`
```

### Friendly Tutor
```typescript
content: `Tu es un tuteur bienveillant et patient.
          Adapte tes explications au niveau de l'apprenant.
          Pose des questions pour vérifier la compréhension.
          Sois enthousiaste et encourageant.`
```

### Concise Assistant
```typescript
content: `Sois très concis. Maximum 2-3 phrases par réponse.
          Pas de détails inutiles.
          Réponds directement à la question.`
```

---

## 🚀 API Limits (Free Tier)

### Rate Limits
- **Requests per minute:** None! 🎉
- **Tokens per day:** Unlimited
- **Concurrent requests:** 30
- **Max tokens per request:** 32,768

### Practical Usage
- Chat: Unlimited messages
- Search: Unlimited queries
- Analysis: Process as much as needed
- **Cost:** $0

---

## 🔒 Security Best Practices

### 1. **Protect Your API Key**
```typescript
// ❌ DON'T do this (in code)
private groqApiKey = 'gsk_xxxx...';

// ✅ DO this (environment variable)
// In .env file:
GROQ_API_KEY=gsk_xxxx...

// In code:
private groqApiKey = process.env['GROQ_API_KEY'] || '';
```

### 2. **For Production**
```bash
# Set environment variable
export GROQ_API_KEY=gsk_your_key_here

# In Angular config (environment.ts)
export const environment = {
  groqApiKey: process.env['GROQ_API_KEY']
};
```

### 3. **Validate Responses**
```typescript
// Check for errors in response
if (response.error) {
  console.error('Groq error:', response.error);
  return null;
}

const reply = response.choices[0]?.message?.content;
if (!reply) {
  console.error('Empty response');
  return null;
}
```

---

## 📝 API Request Format

### Structure
```typescript
{
  model: string,              // Required: model ID
  messages: Array,            // Required: conversation history
  temperature?: number,       // Optional: 0-2 (default: 0.7)
  top_p?: number,            // Optional: nucleus sampling
  top_k?: number,            // Optional: top-k sampling
  max_tokens?: number,       // Optional: max response length
  stream?: boolean,          // Optional: streaming response
  frequency_penalty?: number,// Optional: reduce repetition
  presence_penalty?: number  // Optional: reduce topic drift
}
```

### Complete Example
```typescript
{
  model: 'mixtral-8x7b-32768',
  messages: [
    {
      role: 'system',
      content: 'You are a helpful assistant.'
    },
    {
      role: 'user',
      content: 'What is 2+2?'
    }
  ],
  temperature: 0.7,
  max_tokens: 100,
  stream: false
}
```

---

## 🧪 Testing Your API Key

### In Browser Console
```javascript
// Test if API key works
const apiKey = 'gsk_your_key_here';
const url = 'https://api.groq.com/openai/v1/chat/completions';

fetch(url, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'mixtral-8x7b-32768',
    messages: [{ role: 'user', content: 'Hello!' }],
    max_tokens: 100
  })
})
.then(r => r.json())
.then(d => console.log(d))
.catch(e => console.error('Error:', e));
```

### Expected Response
```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "mixtral-8x7b-32768",
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "Hello! How can I help you today?"
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 12,
    "total_tokens": 22
  }
}
```

---

## ❌ Common Errors & Fixes

### Error: "401 Unauthorized"
```
❌ Problem: Invalid API key
✅ Fix: Check key in console.groq.com
✅ Fix: Ensure key starts with 'gsk_'
✅ Fix: No extra spaces in key
```

### Error: "429 Too Many Requests"
```
❌ Problem: Rate limit exceeded (unlikely on free tier)
✅ Fix: Add delay between requests
✅ Fix: Use exponential backoff
✅ Fix: Contact Groq support
```

### Error: "Model not found"
```
❌ Problem: Wrong model name
✅ Fix: Use one of these:
   - mixtral-8x7b-32768
   - llama-3-70b-versatile
   - gemma-7b-it
```

### Error: "Empty response"
```
❌ Problem: API didn't return content
✅ Fix: Check system message
✅ Fix: Verify user message isn't empty
✅ Fix: Check max_tokens setting
```

---

## 📊 Usage Monitoring

### Check Usage in Console
1. Go to: https://console.groq.com
2. Look at "Usage" section
3. See tokens used, requests made
4. View API logs

### Current App Usage
- Per message: ~50-200 tokens
- With 1000 messages: ~100-200k tokens
- Cost: **$0** (free tier)

---

## 🔄 Fallback Strategy (Already Implemented)

If Groq API fails for any reason:

```typescript
async replyStream(userText: string, callback: AiStreamCallback) {
  try {
    if (this.groqApiKey && !this.groqApiKey.includes('YOUR_')) {
      await this.replyWithGroq(userText, callback);  // Try API
    } else {
      this.replyWithPatterns(userText, callback);    // Use patterns
    }
  } catch (error) {
    console.warn('API failed, using patterns');
    this.replyWithPatterns(userText, callback);      // Fallback
  }
}
```

---

## 💡 Pro Tips

1. **Start with Mixtral 8x7B** - Best balance of speed and quality
2. **Monitor tokens** - Free tier is unlimited, but good to track
3. **Use lower temperature** - For consistent, reliable responses
4. **Add system message** - Makes AI more predictable and helpful
5. **Cache responses** - Save common Q&A for instant replies
6. **Test locally** - Use console.groq.com test tool first

---

## 📚 Resources

| Resource | URL |
|----------|-----|
| Groq Console | https://console.groq.com |
| API Docs | https://console.groq.com/docs |
| Model Info | https://console.groq.com/docs/models |
| REST API Ref | https://console.groq.com/docs/api-reference |

---

## ✅ Setup Checklist

- [ ] Account created at https://console.groq.com
- [ ] API key generated
- [ ] API key copied (starts with `gsk_`)
- [ ] API key added to `src/app/core/ai.service.ts`
- [ ] App restarted
- [ ] First message sent
- [ ] AI responds with real response
- [ ] Typing animation shows
- [ ] Multiple responses work

---

**You're all set to use Groq API! 🚀**

Enjoy unlimited free AI! 🤖
