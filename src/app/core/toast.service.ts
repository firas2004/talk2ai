import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  show(message: string, ms = 3000) {
    try {
      const el = document.createElement('div');
      el.className = 'talk2ai-toast';
      el.textContent = message;
      Object.assign(el.style, {
        position: 'fixed',
        right: '20px',
        bottom: '20px',
        padding: '10px 14px',
        background: 'rgba(0,0,0,0.85)',
        color: 'white',
        borderRadius: '8px',
        zIndex: '10000',
        opacity: '0',
        transition: 'opacity 260ms ease, transform 260ms ease',
        transform: 'translateY(8px)'
      });
      document.body.appendChild(el);
      // show
      requestAnimationFrame(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        setTimeout(() => el.remove(), 300);
      }, ms);
    } catch (e) {
      // ignore
      console.warn('Toast error', e);
    }
  }
}
