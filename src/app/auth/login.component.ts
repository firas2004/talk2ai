import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ConversationService } from '../core/conversation.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  auth = inject(AuthService);
  router = inject(Router);
  convService = inject(ConversationService);

  email = signal('');
  password = signal('');
  loading = signal(false);
  error = signal('');

  async submit() {
    this.error.set('');
    this.loading.set(true);

    const result = await this.auth.login(this.email(), this.password());
    
    console.log('Login result:', result);
    console.log('Is logged in after login:', this.auth.isLoggedIn());
    console.log('LocalStorage token:', localStorage.getItem('token'));

    this.loading.set(false);

    if (result === true) {
      // after login, if admin go to admin dashboard, otherwise go to or create a personal conversation
      const user = this.auth.getCurrentUser();
      if (user && user.isAdmin) {
        this.router.navigate(['/dashboard/admin']);
      } else {
        // ensure user has at least one conversation
        const convs = this.convService?.conversations?.() || [];
        const myConv = convs.find(c => c.ownerEmail === user?.email);
        if (myConv) {
          this.router.navigate(['/dashboard/chat', myConv.id]);
        } else {
          try {
            const created = this.convService.create('My first conversation', 'personal', user?.email);
            this.router.navigate(['/dashboard/chat', created.id]);
          } catch {
            this.router.navigate(['/dashboard']);
          }
        }
      }
    } else {
      this.error.set('Invalid credentials or blocked.');
    }
  }

  isBlocked = () => this.auth.isBlocked();
  attempts = () => this.auth.loginAttempts();
}
