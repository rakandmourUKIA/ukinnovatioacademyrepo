import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CustomerAuthService } from '../../core/customer-auth/customer-auth.service';
import { ACCOUNT_SHELL_STYLES } from './account-shell.styles';

/**
 * Two-step password reset (no email service):
 *   1. Customer proves identity by submitting name + email + DOB.
 *      Server returns a short-lived reset token if the identity matches.
 *   2. Customer enters a new password — token + password go back to the
 *      server which updates the password hash.
 */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="acc-page">
      <div class="acc-card">
        <span class="acc-eyebrow">Password reset</span>
        <h1 class="acc-title">Reset your <em>password.</em></h1>

        @if (step() === 'identity') {
          <p class="acc-lead">We don't have email reset yet — confirm your name, email and date of birth to prove this is your account.</p>

          @if (errorMessage()) { <div class="acc-msg err">{{ errorMessage() }}</div> }

          <form class="acc-form" [formGroup]="identityForm" (ngSubmit)="submitIdentity()">
            <div class="acc-field">
              <label for="name">Full name</label>
              <input id="name" formControlName="name" autocomplete="name" />
            </div>
            <div class="acc-field">
              <label for="email">Email</label>
              <input id="email" type="email" formControlName="email" autocomplete="email" />
            </div>
            <div class="acc-field">
              <label for="dob">Date of birth</label>
              <input id="dob" type="date" formControlName="dateOfBirth" />
            </div>
            <button class="btn btn-primary btn-lg acc-submit" type="submit" [disabled]="identityForm.invalid || submitting()">
              {{ submitting() ? 'Checking…' : 'Continue' }}
            </button>
          </form>
        } @else {
          <p class="acc-lead">Identity confirmed. Enter a new password to finish.</p>

          @if (errorMessage()) { <div class="acc-msg err">{{ errorMessage() }}</div> }
          @if (successMessage()) { <div class="acc-msg ok">{{ successMessage() }}</div> }

          <form class="acc-form" [formGroup]="resetForm" (ngSubmit)="submitReset()">
            <div class="acc-field">
              <label for="pw">New password</label>
              <input id="pw" type="password" formControlName="newPassword" autocomplete="new-password" />
            </div>
            <div class="acc-field">
              <label for="pw2">Confirm new password</label>
              <input id="pw2" type="password" formControlName="confirmPassword" autocomplete="new-password" />
            </div>
            <button class="btn btn-primary btn-lg acc-submit" type="submit" [disabled]="resetForm.invalid || submitting()">
              {{ submitting() ? 'Saving…' : 'Save new password' }}
            </button>
          </form>
        }

        <div class="acc-foot">
          <a routerLink="/login">Back to sign in</a>
          <a routerLink="/signup">Create an account</a>
        </div>
      </div>
    </div>
  `,
  styles: [ACCOUNT_SHELL_STYLES],
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private auth = inject(CustomerAuthService);
  private router = inject(Router);

  step = signal<'identity' | 'reset'>('identity');
  submitting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  resetToken = signal<string | null>(null);

  identityForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    dateOfBirth: ['', [Validators.required]],
  });

  resetForm = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
  });

  submitIdentity() {
    if (this.identityForm.invalid || this.submitting()) return;
    const { name, email, dateOfBirth } = this.identityForm.getRawValue();
    this.submitting.set(true);
    this.errorMessage.set(null);
    this.auth.verifyIdentity(name, email, dateOfBirth).subscribe({
      next: (r) => {
        this.submitting.set(false);
        this.resetToken.set(r.resetToken);
        this.step.set('reset');
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message || 'Could not verify identity.');
      },
    });
  }

  submitReset() {
    if (this.resetForm.invalid || this.submitting()) return;
    const v = this.resetForm.getRawValue();
    if (v.newPassword !== v.confirmPassword) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }
    const token = this.resetToken();
    if (!token) {
      this.errorMessage.set('Reset session expired — please start again.');
      this.step.set('identity');
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set(null);
    this.auth.resetPassword(token, v.newPassword, v.confirmPassword).subscribe({
      next: () => {
        this.submitting.set(false);
        this.successMessage.set('Password updated — sign in with your new password.');
        setTimeout(() => this.router.navigate(['/login']), 1200);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message || 'Could not reset password.');
      },
    });
  }
}
