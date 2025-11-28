import { Component, inject, signal, ViewChild, ElementRef, effect } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ConversationService, ChatMessage } from '../core/conversation.service';
import { AiService } from '../core/ai.service';
import { v4 as uuidv4 } from 'uuid';

@Component({
  standalone: true,
  selector: 'app-chat',
  imports: [CommonModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent {

  @ViewChild('messagesContainer') messagesContainer?: ElementRef;

  route = inject(ActivatedRoute);
  convService = inject(ConversationService);
  aiService = inject(AiService);

  conversationId = signal<string>('');
  messages = signal<ChatMessage[]>([]);
  conversationName = signal<string>('');
  conversationCreatedAt = signal<string>('');
  userInput = signal('');
  editingId = signal<string | null>(null);
  editingText = signal('');

  constructor() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.conversationId.set(id);
        const conv = this.convService.getById(id);
        this.messages.set(conv?.messages || []);
        this.conversationName.set(conv?.name || 'Conversation');
        this.conversationCreatedAt.set(conv?.createdAt || '');
      }
    });

    // Auto-scroll to bottom whenever messages change
    effect(() => {
      this.messages();
      setTimeout(() => this.scrollToBottom(), 0);
    });
  }

  // helper to check loading for the currently selected conversation
  isLoadingNow() {
    const id = this.conversationId();
    if (!id) return false;
    return this.convService.isLoading(id);
  }

  private scrollToBottom() {
    try {
      const element = this.messagesContainer?.nativeElement;
      if (element) {
        element.scrollTop = element.scrollHeight;
      }
    } catch {}
  }

  sendMessage() {
    const text = this.userInput().trim();
    if (!text || this.isLoadingNow()) return;

    const msg: ChatMessage = {
      id: uuidv4(),
      sender: 'user',
      text,
      createdAt: new Date().toISOString()
    };

    this.convService.addMessage(this.conversationId(), msg);
    this.messages.set([...this.messages(), msg]);
    this.userInput.set('');

    this.getAiReply(text);
  }

  private getAiReply(userText: string) {
    // mark loading for this conversation only
    this.convService.setLoading(this.conversationId(), true);

    const aiMsg: ChatMessage = {
      id: uuidv4(),
      sender: 'ai',
      text: '',
      createdAt: new Date().toISOString()
    };

    this.messages.set([...this.messages(), aiMsg]);
    this.convService.addMessage(this.conversationId(), aiMsg);

    let fullText = '';

    this.aiService.replyStream(userText, (chunk: string, done: boolean) => {
      fullText += chunk;

      const updatedMessages = this.messages().map(m =>
        m.id === aiMsg.id ? { ...m, text: fullText } : m
      );
      this.messages.set(updatedMessages);

      if (done) {
        // clear loading for this conversation
        this.convService.setLoading(this.conversationId(), false);
        // Update the message text in the service with the full response
        this.convService.editMessage(this.conversationId(), aiMsg.id, fullText);
      }
    });
  }

  deleteMessage(msgId: string) {
    this.convService.deleteMessage(this.conversationId(), msgId);
    this.messages.set(this.messages().filter(m => m.id !== msgId));
  }

  startEdit(msg: ChatMessage) {
    this.editingId.set(msg.id);
    this.editingText.set(msg.text);
  }

  onEditTextChange(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    this.editingText.set(target.value);
  }

  cancelEdit() {
    this.editingId.set(null);
    this.editingText.set('');
  }

  saveEdit(msgId: string) {
    const newText = this.editingText().trim();
    if (!newText) return;

    this.convService.editMessage(this.conversationId(), msgId, newText);
    this.messages.set(
      this.messages().map(m => 
        m.id === msgId ? { ...m, text: newText } : m
      )
    );

    this.cancelEdit();
  }
}
