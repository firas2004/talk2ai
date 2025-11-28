import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConversationsListComponent } from '../conversations/conversations-list.component';
import { SettingsComponent } from '../settings/settings.component';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../core/theme.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, ConversationsListComponent, SettingsComponent],
  template: `
    <div class="main-layout">
      <app-conversations-list></app-conversations-list>
      <div class="content">
        <div class="top-bar">
          <div class="left-area"></div>
          <div class="right-area">
            <button class="logout-top-btn" (click)="logoutTopBar()" title="Logout">⎋</button>
            <button class="theme-toggle" (click)="toggleTheme()" title="Toggle theme">
              <span class="sun">☀️</span>
              <span class="toggle-knob"></span>
              <span class="moon">🌙</span>
            </button>
            <button class="settings-btn" (click)="showSettings.set(true)" title="Settings">⚙️</button>
          </div>
        </div>
        <router-outlet></router-outlet>
      </div>
      @if (showSettings()) {
        <app-settings></app-settings>
      }
    </div>
  `,
  styles: [`
    .main-layout {
      display: flex;
      height: 100vh;
      width: 100%;
    }

    .content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .top-bar {
      padding: 10px 20px;
      border-bottom: 1px solid var(--border);
      background: var(--panel-bg);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
      color: var(--text);
    }

    .top-bar .right-area { display:flex; gap:8px; align-items:center; }
    .logout-top-btn { background: transparent; border: 1px solid var(--border); padding:6px 8px; border-radius:6px; cursor:pointer; font-size:16px; color: var(--text); }
    .logout-top-btn:hover { background: rgba(102,126,234,0.1); }
    .logout-top-btn:active { transform: translateY(1px); }

    .theme-toggle {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap:8px;
      padding:6px 10px;
      background: var(--theme-toggle-bg, linear-gradient(90deg, #667eea, #764ba2));
      border-radius: 999px;
      border: 1px solid var(--border);
      color: #fff;
      cursor: pointer;
      height:34px;
      overflow: hidden;
      transition: background 0.3s ease;
    }
    .theme-toggle .sun { opacity: .8; }
    .theme-toggle .moon { opacity: .8; }
    .theme-toggle .toggle-knob {
      width:18px; height:18px; background: #f8fafc; border-radius:50%; box-shadow: 0 2px 6px rgba(2,6,23,.5); margin:0 6px; transition: transform .3s ease;
    }
    :host-context(.theme-dark) .theme-toggle {
      background: var(--theme-toggle-bg, linear-gradient(90deg, #4b6ef5, #6b4bd6));
    }
    :host-context(.theme-dark) .theme-toggle .toggle-knob {
      transform: translateX(20px);
    }

    .settings-btn {
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      padding: 5px 10px;
      border-radius: 6px;
      transition: background 0.2s;
    }

    .settings-btn:hover {
      background: rgba(0, 0, 0, 0.1);
    }

    ::ng-deep router-outlet + * {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
    }
  `]
})
export class MainLayoutComponent {
  showSettings = signal(false);
  private theme = inject(ThemeService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  isDarkTheme = signal(this.theme.getTheme() === 'dark');

  constructor() {
    window.addEventListener('closeSettings', () => {
      this.showSettings.set(false);
    });
  }

  toggleTheme() {
    this.theme.toggle();
    this.isDarkTheme.set(this.theme.getTheme() === 'dark');
  }

  logoutTopBar() {
    // immediate logout from top bar
    this.auth.logout();
    try { this.toast.show('Logged out'); } catch {}
    this.router.navigate(['/login']);
  }
}
