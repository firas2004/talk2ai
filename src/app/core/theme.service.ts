import { Injectable } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private key = 'talk2ai_theme';

  constructor() {
    const t = this.getTheme();
    this.apply(t);
  }

  getTheme(): Theme {
    try {
      const v = localStorage.getItem(this.key) as Theme | null;
      return v || 'light';
    } catch {
      return 'light';
    }
  }

  setTheme(t: Theme) {
    try { localStorage.setItem(this.key, t); } catch {}
    this.apply(t);
  }

  toggle() {
    const next: Theme = this.getTheme() === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
  }

  private apply(t: Theme) {
    const root = document.documentElement;
    root.classList.remove('theme-light', 'theme-dark');
    root.classList.add('theme-' + t);
  }
}
