import { Injectable, inject, signal } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ThemeService } from './theme.service';
import { v4 as uuidv4 } from 'uuid';

export interface UserAccount {
  id: string;
  email: string;
  password: string; // NOTE: stored in plaintext for demo only — not secure
  name?: string;
  isAdmin?: boolean;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private platformId = inject(PLATFORM_ID);
  private isAuthenticatedSignal = signal<boolean>(this.checkToken());
  currentUser = signal<UserAccount | null>(null);

  loginAttempts = signal(0);
  maxAttempts = 5;
  blockDurationMs = 30000; // 30 sec
  private blockTimer: any = null;

  private checkToken(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    try {
      const token = localStorage.getItem('token');
      return !!token;
    } catch {
      return false;
    }
  }

  private usersKey = 'talk2ai_users';

  constructor() {
    // ensure an admin account exists
    try {
      if (isPlatformBrowser(this.platformId)) {
        const raw = localStorage.getItem(this.usersKey);
        const users: UserAccount[] = raw ? JSON.parse(raw) : [];
        const hasAdmin = users.some(u => u.email === 'admin@talk2ai.com');
        if (!hasAdmin) {
          const admin: UserAccount = {
            id: uuidv4(),
            email: 'admin@talk2ai.com',
            password: 'adminpass', // default admin password
            name: 'Administrator',
            isAdmin: true,
            createdAt: new Date().toISOString()
          };
          users.push(admin);
          localStorage.setItem(this.usersKey, JSON.stringify(users));
        }
      }
    } catch {}
  }

  private loadUsers(): UserAccount[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      const raw = localStorage.getItem(this.usersKey);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }

  private saveUsers(users: UserAccount[]) {
    if (!isPlatformBrowser(this.platformId)) return;
    try { localStorage.setItem(this.usersKey, JSON.stringify(users)); } catch {}
  }

  getUsers() {
    return this.loadUsers();
  }

  getCurrentUser() {
    return this.currentUser();
  }

  isBlocked(): boolean {
    return this.loginAttempts() >= this.maxAttempts;
  }

  private startBlockTimer() {
    if (this.blockTimer) return;

    this.blockTimer = setTimeout(() => {
      this.loginAttempts.set(0);
      this.blockTimer = null;
    }, this.blockDurationMs);
  }

  // 🔥 Fix: MUST return Promise<boolean>
  login(email: string, password: string): Promise<boolean> {
    return new Promise((resolve) => {

      if (this.isBlocked()) {
        return resolve(false);
      }

      // check against stored users
      const users = this.loadUsers();
      const user = users.find(u => u.email === email);
      if (user && user.password === password) {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('token', 'talk2ai-token');
          localStorage.setItem('isAdmin', user.isAdmin ? 'true' : 'false');
          this.currentUser.set(user);
          this.isAuthenticatedSignal.set(true);
        }
        this.loginAttempts.set(0);
        return resolve(true);
      }

      // Wrong credentials
      this.loginAttempts.update(v => v + 1);

      if (this.isBlocked()) {
        this.startBlockTimer();
      }

      return resolve(false);
    });
  }

  signup(email: string, password: string, name?: string): Promise<{ success: boolean; message?: string }> {
    return new Promise(resolve => {
      if (!isPlatformBrowser(this.platformId)) return resolve({ success: false, message: 'Not available' });
      const users = this.loadUsers();
      if (users.find(u => u.email === email)) return resolve({ success: false, message: 'Email already registered' });
      if (password.length < 6) return resolve({ success: false, message: 'Password must be at least 6 characters' });
      const user: UserAccount = {
        id: uuidv4(),
        email,
        password,
        name: name || email.split('@')[0],
        isAdmin: false,
        createdAt: new Date().toISOString()
      };
      users.push(user);
      this.saveUsers(users);
      // auto-login the new user
      localStorage.setItem('token', 'talk2ai-token');
      localStorage.setItem('isAdmin', 'false');
      this.currentUser.set(user);
      this.isAuthenticatedSignal.set(true);
      return resolve({ success: true });
    });
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      try {
        // remove auth token
        localStorage.removeItem('token');
        // clear admin flag and theme for a full sign-out
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('talk2ai_theme');
      } catch {}
      this.isAuthenticatedSignal.set(false);
    }
    // reset theme to light for logged-out users
    try {
      const themeSvc = inject(ThemeService);
      themeSvc.setTheme('light');
    } catch {}
  }

  isLoggedIn(): boolean {
    // First check the signal (fast path)
    if (this.isAuthenticatedSignal()) return true;
    
    // Then verify against actual storage (fallback for edge cases)
    if (!isPlatformBrowser(this.platformId)) return false;
    
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // Update signal if token found
        this.isAuthenticatedSignal.set(true);
        return true;
      }
    } catch {
      return false;
    }
    
    return false;
  }
}
