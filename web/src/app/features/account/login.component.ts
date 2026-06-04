import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CustomerAuthService } from '../../core/customer-auth/customer-auth.service';
import { ACCOUNT_SHELL_STYLES } from './account-shell.styles';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="acc-page">
      <div class="acc-card">
        <span class="acc-eyebrow">Sign in</span>
        <h1 class="acc-title">Welcome <em>back.</em></h1>
        <p class="acc-lead">Sign in to track your enrolments and see any coupon codes the team has issued.</p>

        @if (reason() === 'expired') {
          <div class="acc-msg err">Your session has expired — please sign in again.</div>
        }
        @if (errorMessage()) {
          <div class="acc-msg err">{{ errorMessage() }}</div>
        }

        <form class="acc-form" [formGroup]="form" (ngSubmit)="submit()">
          <div class="acc-field">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" autocomplete="email" />
          </div>
          <div class="acc-field">
            <label for="pw">Password</label>
            <input id="pw" type="password" formControlName="password" autocomplete="current-password" />
          </div>
          <button class="btn btn-primary btn-lg acc-submit" type="submit" [disabled]="form.invalid || submitting()">
            {{ submitting() ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <div class="acc-foot">
          <a routerLink="/forgot-password">Forgot password?</a>
          <span>New here? <a routerLink="/signup" [queryParams]="{ returnUrl: returnUrl() || null }">Create an account</a></span>
        </div>
      </div>
      <p class="acc-admin-link"><a routerLink="/admin/login">Admin sign in →</a></p>
    </div>
  `,
  styles: [ACCOUNT_SHELL_STYLES],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(CustomerAuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  returnUrl = signal<string | null>(this.route.snapshot.queryParamMap.get('returnUrl'));
  reason = signal<string | null>(this.route.snapshot.queryParamMap.get('reason'));

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  submit() {
    if (this.form.invalid || this.submitting()) return;
    const { email, password } = this.form.getRawValue();
    this.submitting.set(true);
    this.errorMessage.set(null);
    this.auth.login(email, password).subscribe({
      next: () => {
        this.submitting.set(false);
        const back = this.returnUrl();
        this.router.navigateByUrl(back && !back.startsWith('/login') ? back : '/dashboard');
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message || err?.message || 'Invalid email or password.');
      },
    });
  }
}
