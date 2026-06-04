import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CustomerAuthService } from '../../core/customer-auth/customer-auth.service';
import { ACCOUNT_SHELL_STYLES } from './account-shell.styles';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="acc-page">
      <div class="acc-card acc-wide">
        <span class="acc-eyebrow">Create account</span>
        <h1 class="acc-title">Join <em>UK Innovation Academy.</em></h1>
        <p class="acc-lead">Sign up to request enrolment on any course. Approved enrolments come with a coupon code from our team.</p>

        @if (errorMessage()) {
          <div class="acc-msg err">{{ errorMessage() }}</div>
        }

        <form class="acc-form" [formGroup]="form" (ngSubmit)="submit()">
          <div class="acc-field">
            <label for="name">Full name</label>
            <input id="name" formControlName="name" autocomplete="name" />
          </div>

          <div class="acc-field">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" autocomplete="email" />
          </div>

          <div class="acc-row">
            <div class="acc-field">
              <label for="dob">Date of birth</label>
              <input id="dob" type="date" formControlName="dateOfBirth" />
            </div>
            <div class="acc-field">
              <label for="mobile">Mobile number</label>
              <input id="mobile" type="tel" formControlName="mobile" autocomplete="tel" />
            </div>
          </div>

          <div class="acc-row">
            <div class="acc-field">
              <label for="pw">Password</label>
              <input id="pw" type="password" formControlName="password" autocomplete="new-password" />
            </div>
            <div class="acc-field">
              <label for="pw2">Confirm password</label>
              <input id="pw2" type="password" formControlName="confirmPassword" autocomplete="new-password" />
            </div>
          </div>

          <button class="btn btn-primary btn-lg acc-submit" type="submit" [disabled]="form.invalid || submitting()">
            {{ submitting() ? 'Creating account…' : 'Create account' }}
          </button>
        </form>

        <div class="acc-foot">
          <span>Already have an account?</span>
          <a routerLink="/login" [queryParams]="{ returnUrl: returnUrl() || null }">Sign in</a>
        </div>
      </div>
      <p class="acc-admin-link"><a routerLink="/admin/login">Admin sign in →</a></p>
    </div>
  `,
  styles: [ACCOUNT_SHELL_STYLES],
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private auth = inject(CustomerAuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  returnUrl = signal<string | null>(this.route.snapshot.queryParamMap.get('returnUrl'));

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(140)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(220)]],
    dateOfBirth: ['', [Validators.required]],
    mobile: ['', [Validators.required, Validators.maxLength(60)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
  });

  submit() {
    if (this.form.invalid || this.submitting()) return;
    const v = this.form.getRawValue();
    if (v.password !== v.confirmPassword) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set(null);
    this.auth.register(v).subscribe({
      next: () => {
        this.submitting.set(false);
        const back = this.returnUrl();
        this.router.navigateByUrl(back && back !== '/login' && back !== '/signup' ? back : '/dashboard');
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message || err?.message || 'Something went wrong.');
      },
    });
  }
}
