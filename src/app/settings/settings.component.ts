import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AiService } from '../core/ai.service';

@Component({
  standalone: true,
  selector: 'app-settings',
  imports: [CommonModule],
  template: `
    <div class="settings-modal">
      <div class="settings-content">
        <h2>Settings</h2>
        <p>Enter your Groq API Key to enable AI responses</p>
        
        <div class="form-group">
          <label>Groq API Key:</label>
          <input 
            type="password" 
            [value]="apiKey()" 
            (input)="apiKey.set($event.target.value)"
            placeholder="gsk_..."
          />
          <small>Get your free API key from <a href="https://console.groq.com" target="_blank">console.groq.com</a></small>
        </div>

        <div class="buttons">
          <button class="save-btn" (click)="saveKey()">Save</button>
          <button class="cancel-btn" (click)="close()">Cancel</button>
        </div>

        <div class="status" [class.success]="saved()">
          {{ saved() ? '✓ Saved! API key is active.' : '' }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-modal {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .settings-content {
      background: white;
      padding: 30px;
      border-radius: 12px;
      width: 90%;
      max-width: 400px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }

    h2 {
      margin: 0 0 10px 0;
    }

    p {
      color: #666;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #333;
    }

    input {
      width: 100%;
      padding: 10px;
      border: 1px solid #aaa;
      border-radius: 6px;
      font-size: 14px;
      box-sizing: border-box;
    }

    input:focus {
      outline: none;
      border-color: #007bff;
    }

    small {
      display: block;
      margin-top: 8px;
      color: #666;
    }

    a {
      color: #007bff;
      text-decoration: none;
    }

    .buttons {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
    }

    button {
      flex: 1;
      padding: 10px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: background 0.2s;
    }

    .save-btn {
      background: #28a745;
      color: white;
    }

    .save-btn:hover {
      background: #218838;
    }

    .cancel-btn {
      background: #6c757d;
      color: white;
    }

    .cancel-btn:hover {
      background: #5a6268;
    }

    .status {
      color: #28a745;
      font-size: 14px;
      text-align: center;
      min-height: 20px;
    }

    .status.success {
      opacity: 1;
    }
  `]
})
export class SettingsComponent {
  aiService = inject(AiService);

  apiKey = signal('');
  saved = signal(false);

  constructor() {
    try {
      const stored = localStorage?.getItem('groq_api_key') || '';
      this.apiKey.set(stored);
    } catch {}
  }

  saveKey() {
    const key = this.apiKey().trim();
    if (key) {
      try {
        localStorage?.setItem('groq_api_key', key);
        this.aiService.setGroqApiKey(key);
        this.saved.set(true);
        setTimeout(() => {
          this.saved.set(false);
          this.close();
        }, 1500);
      } catch {}
    }
  }

  close() {
    // This will be handled by parent component
    window.dispatchEvent(new CustomEvent('closeSettings'));
  }
}
