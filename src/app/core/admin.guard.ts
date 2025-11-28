import { Injectable, inject } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { ConversationService } from './conversation.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  private router = inject(Router);
  private convService = inject(ConversationService);

  canActivate(): boolean {
    try {
      const isAdmin = localStorage.getItem('isAdmin') === 'true';
      if (isAdmin) return true;
    } catch {}

    // fallback: navigate to first conversation if available, else login
    const conv = this.convService.conversations()?.[0];
    if (conv) {
      this.router.navigate(['/dashboard/chat', conv.id]);
      return false;
    }

    this.router.navigate(['/login']);
    return false;
  }
}
