import { Component, inject, signal, AfterViewInit, ViewChild, ElementRef, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { ConversationService } from '../core/conversation.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  standalone: true,
  selector: 'app-conversations-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './conversations-list.component.html',
  styleUrls: ['./conversations-list.component.scss']
})
export class ConversationsListComponent {

  convService = inject(ConversationService);
  router = inject(Router);
  auth = inject(AuthService);
  toast = inject(ToastService);

  // logout confirmation dialog
  showLogoutConfirm = signal(false);

  @ViewChild('logoutBtn', { read: ElementRef }) logoutBtn?: ElementRef<HTMLButtonElement>;

  ngAfterViewInit(): void {
    // Auto-focus logout button a short time after view init so users can quickly logout
    try {
      setTimeout(() => {
        this.logoutBtn?.nativeElement?.focus();
      }, 120);
    } catch {}
  }

  conversations = this.convService.conversations;

  filteredConversations = computed(() => {
    const user = this.auth.getCurrentUser ? this.auth.getCurrentUser() : null;
    const isAdmin = (() => {
      try { return localStorage.getItem('isAdmin') === 'true'; } catch { return false; }
    })();
    if (isAdmin) return this.convService.conversations();
    if (!user) return [] as any[];
    return this.convService.conversations().filter(c => c.ownerEmail === user.email);
  });

  // helper to check if a conversation is active based on current URL
  isActive(id: string) {
    try {
      return this.router.url.includes('/chat/' + id);
    } catch {
      return false;
    }
  }

  onConversationClick(id: string) {
    console.log('Navigating to /dashboard/chat/', id);
    this.router.navigate(['/dashboard/chat', id]);
  }

  createConversation() {
    const name = prompt('Conversation name:');
    if (!name) return;
    const owner = this.auth.getCurrentUser ? this.auth.getCurrentUser()?.email : null;
    const conv = this.convService.create(name, 'personal', owner || undefined);
    this.router.navigate(['/dashboard/chat', conv.id]);
  }

  deleteConversation(id: string) {
    if (confirm('Delete this conversation?'))
      this.convService.delete(id);
  }

  logout() {
    // open confirmation modal
    this.showLogoutConfirm.set(true);
  }

  confirmLogout() {
    this.showLogoutConfirm.set(false);
    this.auth.logout();
    try { this.toast.show('Logged out'); } catch {}
    this.router.navigate(['/login']);
  }

  cancelLogout() {
    this.showLogoutConfirm.set(false);
  }
}
