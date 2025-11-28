import { Injectable } from '@angular/core';

export type AiStreamCallback = (chunk: string, done: boolean) => void;

@Injectable({ providedIn: 'root' })
export class AiService {

  private groqApiKey = this.loadApiKey();
  private groqUrl = 'https://api.groq.com/openai/v1/chat/completions';

  private loadApiKey(): string {
    try {
      return localStorage?.getItem('groq_api_key') || '';
    } catch {
      return '';
    }
  }

  private patterns = [
    { match: /bonjour|salut|hello|hi|hey/i, reply: 'Bonjour! Comment puis-je aider? ' },
    { match: /comment ça va|how are you/i, reply: 'Je vais bien! Et toi? ' },
    { match: /angular|component|service|inject/i, reply: 'Angular 18 avec standalone et signals! Tu veux un exemple?' },
    { match: /typescript|ts|type/i, reply: 'TypeScript est excellent pour le typage! Des questions?' },
    { match: /html|template|ngfor|ngif/i, reply: 'Templates Angular modernes avec @if et @for. Besoin d’aide?' },
    { match: /css|scss|style|flexbox|grid/i, reply: 'Flexbox ou CSS Grid? Je peux expliquer ou donner un exemple!' },
    { match: /help|aide|projet|project/i, reply: 'Je peux aider avec ton projet Talk2AI! Quelle partie?' },
    { match: /bug|error|problème|crash/i, reply: 'Un bug? Décris-moi l’erreur. ' },
    { match: /thanks|merci|thank you/i, reply: 'Avec plaisir! ' },
    { match: /ok|yes|oui|yeah/i, reply: 'Super! Que puis-je faire? ' },
    { match: /au revoir|bye|goodbye/i, reply: 'À bientôt! ' },
  ];

  constructor() {}

  async replyStream(userText: string, callback: AiStreamCallback) {
    try {
      await this.replyWithGroq(userText, callback);
    } catch (error) {
      console.error('Groq API failed → fallback to patterns');
      this.replyWithPatterns(userText, callback);
    }
  }

  private async replyWithGroq(userText: string, callback: AiStreamCallback) {
    if (!this.groqApiKey) {
      throw new Error('No Groq API key found');
    }

    const models = [
      'llama-3.3-70b-versatile',
      'mixtral-8x7b-32768',
      'llama-3.1-8b-instant'
    ];

    let lastError: any = null;

    for (const model of models) {
      try {
        const payload = {
          model,
          messages: [
            { role: 'system', content: 'You are a helpful AI assistant.' },
            { role: 'user', content: userText }
          ],
          temperature: 0.7,
          max_tokens: 2000
        };

        const response = await fetch(this.groqUrl, {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + this.groqApiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const text = await response.text();

        if (!response.ok) {
          let err: any = text;
          try { err = JSON.parse(text); } catch {}

          const code = err?.error?.code || '';
          const message = err?.error?.message || '';

          if (code === 'model_decommissioned' || message.includes('decommissioned')) {
            lastError = err;
            continue;
          }

          throw new Error('Groq error: ' + text);
        }

        const data = JSON.parse(text);
        const reply = data.choices?.[0]?.message?.content || data.output_text || '';

        if (!reply) throw new Error('Empty AI response');

        this.streamText(reply, callback);
        return;

      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error('All models failed');
  }

  private streamText(text: string, callback: AiStreamCallback) {
    let i = 0;

    const stream = () => {
      if (i < text.length) {
        callback(text[i], i === text.length - 1);
        i++;
        setTimeout(stream, Math.random() * 40 + 20);
      }
    };

    stream();
  }

  private replyWithPatterns(userText: string, callback: AiStreamCallback) {
    const reply = this.findReply(userText);
    let i = 0;

    const interval = setInterval(() => {
      const chunk = reply.slice(i, i + 30);
      i += 30;

      callback(chunk, i >= reply.length);

      if (i >= reply.length) clearInterval(interval);
    }, 80);
  }

  private findReply(text: string): string {
    for (let p of this.patterns) {
      if (p.match.test(text)) return p.reply;
    }
    return 'Intéressant! Tu peux développer? ';
  }

  setGroqApiKey(key: string) {
    this.groqApiKey = key;
    localStorage?.setItem('groq_api_key', key);
  }
}
