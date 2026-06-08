import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-admin-login',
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
      <div class="glow glow-1"></div>
      <div class="glow glow-2"></div>

      <mat-card class="login-card">
        <div class="brand">
          <img src="assets/uk-innovation-academy-logo.png" alt="UIA crest" />
          <div>
            <h2>UK Innovation Academy</h2>
            <p class="muted">Admin console</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" autocomplete="off">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="username" required />
          </mat-form-field>
          <mat-form-field appearance="outline" class="full">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" required />
          </mat-form-field>

          @if (expired() && !error()) {
            <div class="notice">Your session expired. Please sign in again to continue.</div>
          }
          @if (error()) {
            <div class="error">{{ error() }}</div>
          }

          <button
            mat-flat-button
            color="primary"
            type="submit"
            class="full submit-btn"
            [disabled]="form.invalid || loading()"
          >
            @if (loading()) {
              <mat-spinner diameter="22"></mat-spinner>
            } @else {
              Sign in
            }
          </button>
        </form>

        <p class="hint">Use the admin credentials configured in your API <code>Seed__AdminEmail</code> / <code>Seed__AdminPassword</code>.</p>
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
    .glow { position: absolute; width: 60%; aspect-ratio: 1; filter: blur(80px); pointer-events: none; }
    .glow-1 { top: -10%; left: -10%; background: radial-gradient(circle, color-mix(in oklab, var(--primary) 22%, transparent), transparent 60%); }
    .glow-2 { bottom: -10%; right: -10%; background: radial-gradient(circle, color-mix(in oklab, var(--gold) 18%, transparent), transparent 65%); }
    .login-card {
      max-width: 440px; width: 100%; padding: 36px;
      border-radius: 18px !important;
      position: relative; z-index: 1;
      box-shadow: 0 30px 60px -30px rgba(15, 25, 60, 0.25) !important;
    }
    .brand { display: flex; align-items: center; gap: 14px; margin-bottom: 28px; }
    .brand img { width: 52px; height: 52px; border-radius: 12px; object-fit: cover; }
    .brand h2 { font-family: var(--f-display); font-size: 18px; font-weight: 500; line-height: 1; margin: 0 0 4px; letter-spacing: -0.015em; }
    .muted { color: var(--ink-3); margin: 0; font-size: 13px; }
    form { display: flex; flex-direction: column; gap: 4px; }
    .full { width: 100%; }
    .submit-btn { height: 48px; border-radius: 10px !important; font-weight: 500 !important; }
    .error {
      background: #fdecec; color: #b81d1d;
      padding: 10px 12px; border-radius: 8px;
      font-size: 13px; margin-bottom: 12px;
    }
    .hint {
      margin: 24px 0 0;
      font-size: 12px; color: var(--ink-3);
      line-height: 1.5;
    }
    code { background: var(--bg-2); padding: 1px 6px; border-radius: 4px; font-size: 11px; font-family: var(--f-mono); }
    .notice { background: #fff7e6; color: #8a5a00; padding: 10px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 12px; }
  `],
})
export class AdminLoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal(false);
  error = signal<string | null>(null);
  expired = signal(this.route.snapshot.queryParamMap.get('reason') === 'expired');

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit() {
    if (this.form.invalid || this.loading()) return;
    this.error.set(null);
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Login failed. Check your credentials.');
      },
    });
  }
}
