import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, NgForOf } from '@angular/common';
import { ConversationService } from '../core/conversation.service';
import { AuthService } from '../core/auth.service';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [CommonModule, NgForOf],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent {
  convService = inject(ConversationService);
  auth = inject(AuthService);
  router = inject(Router);

  accounts = signal(this.auth.getUsers());
  selectedAccount = signal<string | null>(null);
  selectedConversations = computed(() => {
    const email = this.selectedAccount();
    if (!email) return [] as any[];
    return this.conversations().filter(c => c.ownerEmail === email);
  });
  accountsTotal = computed(() => this.accounts().length);

  // distribution of conversations per account (top 10)
  convsByAccount = computed(() => {
    const convs = this.conversations();
    const map: Record<string, number> = {};
    convs.forEach(c => { const k = c.ownerEmail || 'unknown'; map[k] = (map[k] || 0) + 1; });
    return Object.keys(map).map(k => ({ label: k, count: map[k] })).sort((a,b)=>b.count-a.count).slice(0,10);
  });

  conversations = this.convService.conversations;

  totalConversations = computed(() => this.conversations().length);

  totalMessages = computed(() => this.conversations().reduce((acc, c) => acc + (c.messages?.length || 0), 0));

  avgMessagesPerConversation = computed(() => {
    const t = this.totalConversations();
    return t === 0 ? 0 : Math.round(this.totalMessages() / t * 100) / 100;
  });

  recent = computed(() => {
    return [...this.conversations()].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 6);
  });

  // distribution used by SVG chart: [{label, count}]
  distribution = computed(() => {
    const items = this.conversations().map(c => ({ label: c.name, count: c.messages?.length || 0 }));
    // sort by count desc
    return items.sort((a, b) => b.count - a.count).slice(0, 10);
  });

  distributionMax = computed(() => {
    const items = this.distribution();
    if (!items || !items.length) return 1;
    return Math.max(...items.map(x => x.count)) || 1;
  });

  viewConversation(id: string) {
    this.router.navigate(['/dashboard/chat', id]);
  }

  viewAccount(email: string) {
    this.selectedAccount.set(email);
  }

  deleteAccount(email: string) {
    if (!confirm('Delete account and all its conversations?')) return;
    // remove account from storage
    const users = this.auth.getUsers().filter(u => u.email !== email);
    try { localStorage.setItem('talk2ai_users', JSON.stringify(users)); } catch {}
    // delete conversations owned by this account
    const convs = this.convService.conversations().filter(c => c.ownerEmail !== email);
    this.convService.conversations.set(convs);
    try { localStorage.setItem('talk2ai_conversations', JSON.stringify(convs)); } catch {}
    // refresh accounts list
    this.accounts.set(this.auth.getUsers());
    this.selectedAccount.set(null);
  }

  round(v: number) {
    return Math.round(v);
  }

  deleteConversation(id: string) {
    if (!confirm('Delete conversation and all messages?')) return;
    this.convService.delete(id);
  }

  exportConversation(id: string) {
    const conv = this.convService.getById(id);
    if (!conv) return;
    const data = JSON.stringify(conv, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${conv.name || 'conversation'}-${conv.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
