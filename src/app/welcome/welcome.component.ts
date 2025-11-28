import { Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss']
})
export class WelcomeComponent {
  router = inject(Router);
  heading = signal('Welcome to Talk2AI');
  subtitle = signal('A friendly place to explore AI-driven conversations. Create an account and get started.');

  goLogin() { this.router.navigate(['/login']); }
  goSignup() { this.router.navigate(['/signup']); }
}
