import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent {
  auth = inject(AuthService);
  router = inject(Router);

  email = signal('');
  password = signal('');
  name = signal('');
  loading = signal(false);
  error = signal('');

  async submit() {
    this.error.set('');
    if (!this.email() || !this.password()) {
      this.error.set('Please provide email and password');
      return;
    }
    this.loading.set(true);
    const res = await this.auth.signup(this.email(), this.password(), this.name() || undefined);
    this.loading.set(false);
    if (res.success) {
      // go to dashboard
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set(res.message || 'Signup failed');
    }
  }
}
