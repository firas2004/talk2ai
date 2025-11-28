import { Injectable, inject } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class BrowserStorageService {

  private platformId = inject(PLATFORM_ID);

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  getItem(key: string): string | null {
    if (!this.isBrowser()) return null;
    return localStorage.getItem(key);
  }

  setItem(key: string, value: string) {
    if (!this.isBrowser()) return;
    localStorage.setItem(key, value);
  }

  removeItem(key: string) {
    if (!this.isBrowser()) return;
    localStorage.removeItem(key);
  }
}
