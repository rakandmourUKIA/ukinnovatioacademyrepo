import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../core/services/contact.service';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, StatusMessageComponent],
  template: `
    <section class="container page">
      <div class="heading">
        <p>Contact</p>
        <h1>Plan training for your team</h1>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <label class="field">
          <span>Name</span>
          <input formControlName="name" autocomplete="name">
        </label>
        <label class="field">
          <span>Email</span>
          <input formControlName="email" autocomplete="email">
        </label>
        <label class="field">
          <span>Company</span>
          <input formControlName="company" autocomplete="organization">
        </label>
        <label class="field">
          <span>Message</span>
          <textarea formControlName="message"></textarea>
        </label>
        <button class="button" type="submit" [disabled]="form.invalid || isSubmitting()">Send message</button>
        <app-status-message [message]="statusMessage()" [tone]="statusTone()" />
      </form>
    </section>
  `,
  styles: [`
    .page {
      padding: 56px 0 80px;
    }

    .heading p {
      color: var(--accent);
      font-weight: 800;
      margin: 0 0 8px;
      text-transform: uppercase;
    }

    h1 {
      font-size: 2.4rem;
      margin: 0 0 28px;
    }

    form {
      display: grid;
      gap: 16px;
      max-width: 680px;
    }

    button:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }
  `]
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly contactService = inject(ContactService);

  readonly isSubmitting = signal(false);
  readonly statusMessage = signal<string | null>(null);
  readonly statusTone = signal<'success' | 'error'>('success');

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(140)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(220)]],
    company: [''],
    message: ['', [Validators.required, Validators.maxLength(4000)]]
  });

  submit(): void {
    if (this.form.invalid) {
      return;
    }

    this.isSubmitting.set(true);
    this.statusMessage.set(null);

    this.contactService.submit(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset();
        this.statusTone.set('success');
        this.statusMessage.set('Thanks. We will get back to you shortly.');
        this.isSubmitting.set(false);
      },
      error: () => {
        this.statusTone.set('error');
        this.statusMessage.set('The message could not be sent. Please try again.');
        this.isSubmitting.set(false);
      }
    });
  }
}
