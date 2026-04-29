import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="login-shell">
      <div class="login-glow login-glow-1"></div>
      <div class="login-glow login-glow-2"></div>

      <mat-card class="login-card">
        <div class="brand-block">
          <div class="brand-mark">UIA</div>
          <div>
            <h2>UK Innovation Academy</h2>
            <p class="muted">Admin console</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" autocomplete="off">
          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="username" required />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" required />
          </mat-form-field>

          @if (error()) {
            <div class="error">{{ error() }}</div>
          }

          <button
            mat-flat-button
            color="primary"
            type="submit"
            class="full-width"
            [disabled]="form.invalid || loading()"
          >
            @if (loading()) {
              <mat-spinner diameter="20"></mat-spinner>
            } @else {
              Sign in
            }
          </button>
        </form>

        <p class="hint">
          Default credentials are seeded from <code>ADMIN_EMAIL</code> /
          <code>ADMIN_PASSWORD</code> env vars on first deploy.
        </p>
      </mat-card>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    .login-shell {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      position: relative;
      overflow: hidden;
      background: var(--bg);
    }
    .login-glow {
      position: absolute;
      width: 60%;
      aspect-ratio: 1;
      filter: blur(80px);
      pointer-events: none;
    }
    .login-glow-1 {
      top: -10%; left: -10%;
      background: radial-gradient(circle, rgba(45, 91, 255, 0.18), transparent 60%);
    }
    .login-glow-2 {
      bottom: -10%; right: -10%;
      background: radial-gradient(circle, rgba(232, 154, 61, 0.14), transparent 65%);
    }
    .login-card {
      max-width: 420px;
      width: 100%;
      padding: 32px;
      border-radius: 16px !important;
      box-shadow: var(--shadow-md) !important;
      position: relative;
      z-index: 1;
    }
    .brand-block {
      display: flex; align-items: center; gap: 14px;
      margin-bottom: 28px;
    }
    .brand-mark {
      width: 44px; height: 44px;
      border-radius: 10px;
      background: var(--ink);
      color: white;
      display: grid; place-items: center;
      font-family: 'Schibsted Grotesk', sans-serif;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-size: 14px;
    }
    h2 { font-size: 18px; line-height: 1; margin: 0 0 4px; }
    .muted { color: var(--ink-3); margin: 0; font-size: 13px; }
    form { display: flex; flex-direction: column; gap: 4px; }
    button[mat-flat-button] { height: 44px; border-radius: 8px !important; }
    .error {
      background: #fdecec;
      color: #b81d1d;
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 12px;
    }
    .hint {
      margin: 24px 0 0;
      font-size: 12px;
      color: var(--ink-3);
      line-height: 1.5;
    }
    code {
      background: var(--bg);
      padding: 1px 5px;
      border-radius: 4px;
      font-size: 11px;
    }
  `],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  async submit() {
    if (this.form.invalid || this.loading()) return;
    this.error.set(null);
    this.loading.set(true);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email, password);
      this.router.navigate(['/']);
    } catch (e: any) {
      this.error.set(e?.error?.error || 'Login failed. Check your credentials.');
    } finally {
      this.loading.set(false);
    }
  }
}
