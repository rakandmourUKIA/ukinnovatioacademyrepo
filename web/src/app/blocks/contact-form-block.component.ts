import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../core/services/contact.service';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { ContactFormContent } from './block-types';

/**
 * Renders the same contact form the original /contact page had, alongside the
 * side panel of contact details. The form POSTs to the existing /api/contact
 * endpoint so submissions still land in the admin Contact form inbox.
 */
@Component({
  selector: 'app-contact-form-block',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SafeHtmlPipe],
  template: `
    <section class="cfb">
      <div class="wrap">
        @if (data?.eyebrow || data?.titleLine1) {
          <header class="cfb-head">
            @if (data?.eyebrow) { <span class="eyebrow">{{ data?.eyebrow }}</span> }
            <h2>
              <span class="rich-inline" [innerHTML]="data?.titleLine1 | safeHtml"></span>
              @if (data?.titleLine2) {
                <span class="rich-inline cfb-accent" [innerHTML]="data?.titleLine2 | safeHtml"></span>
              }
            </h2>
            @if (data?.lead) {
              <div class="rich-block cfb-lead" [innerHTML]="data?.lead | safeHtml"></div>
            }
          </header>
        }

        <div class="contact-grid">
          <form class="contact-form" [formGroup]="form" (ngSubmit)="submit()">
            <div class="field">
              <label for="cfb-name">Name</label>
              <input id="cfb-name" formControlName="name" autocomplete="name" />
            </div>
            <div class="field">
              <label for="cfb-email">Work email</label>
              <input id="cfb-email" type="email" formControlName="email" autocomplete="email" />
            </div>
            <div class="field">
              <label for="cfb-company">Company</label>
              <input id="cfb-company" formControlName="company" autocomplete="organization" />
            </div>
            <div class="field">
              <label for="cfb-message">What would you like to achieve?</label>
              <textarea id="cfb-message" rows="6" formControlName="message"></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-lg" [disabled]="form.invalid || sending()">
              {{ sending() ? 'Sending…' : 'Send message' }}
            </button>
            @if (statusMessage()) {
              <p class="status" [class.error]="statusTone() === 'error'">{{ statusMessage() }}</p>
            }
          </form>

          <aside class="contact-side">
            <h3 class="contact-title">
              <span class="rich-inline" [innerHTML]="data?.sideTitle | safeHtml"></span>
              @if (data?.sideTitleAccent) {
                <span class="rich-inline cfb-accent" [innerHTML]="data?.sideTitleAccent | safeHtml"></span>
              }
            </h3>
            @if (data?.sideLead) {
              <div class="contact-lead rich-block" [innerHTML]="data?.sideLead | safeHtml"></div>
            }
            @if (data?.sideLocation) {
              <div class="contact-row"><span class="label">Location</span><span class="value">{{ data?.sideLocation }}</span></div>
            }
            @if (data?.sideEmail) {
              <div class="contact-row"><span class="label">Email</span><span class="value"><a [href]="'mailto:' + data?.sideEmail">{{ data?.sideEmail }}</a></span></div>
            }
            @if (data?.sidePhone) {
              <div class="contact-row"><span class="label">Telephone</span><span class="value"><a [href]="'tel:' + telHref()">{{ data?.sidePhone }}</a></span></div>
            }
            @if (data?.sideWebsite) {
              <div class="contact-row"><span class="label">Website</span><span class="value"><a [href]="'https://' + data?.sideWebsite" target="_blank" rel="noopener">{{ data?.sideWebsite }}</a></span></div>
            }
            @if (data?.sideRecognition) {
              <div class="contact-row"><span class="label">Recognition</span><span class="value">{{ data?.sideRecognition }}</span></div>
            }
          </aside>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .cfb { padding: clamp(40px, 6vw, 88px) 0; }
    .cfb-head { margin-bottom: clamp(28px, 4vw, 48px); max-width: 70ch; }
    .cfb-head h2 {
      font-family: var(--f-display);
      font-size: clamp(32px, 4vw, 56px);
      line-height: 1.05; letter-spacing: -0.03em; font-weight: 400;
      margin: 14px 0 14px; max-width: 22ch;
    }
    .cfb-accent { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .cfb-lead { color: var(--ink-2); font-size: 16.5px; line-height: 1.6; }

    .contact-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: clamp(32px, 4vw, 64px); align-items: start; }
    @media (max-width: 900px) { .contact-grid { grid-template-columns: 1fr; } }

    .contact-form {
      background: var(--bg); border: 1px solid var(--line); border-radius: 18px;
      padding: clamp(28px, 3vw, 40px); display: grid; gap: 18px;
    }
    .field { display: grid; gap: 8px; }
    .field label { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-3); }
    .field input, .field textarea {
      background: white; border: 1px solid var(--line); border-radius: 10px;
      padding: 12px 14px; font: inherit; color: var(--ink); outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .field input:focus, .field textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
    }
    .field textarea { resize: vertical; min-height: 132px; }
    button[disabled] { opacity: 0.6; cursor: not-allowed; }
    .status { color: var(--gold-deep); font-size: 14px; margin: 0; }
    .status.error { color: oklch(0.5 0.18 25); }

    .contact-side {
      background: var(--ink); color: white;
      border-radius: 18px; padding: clamp(28px, 3vw, 40px);
      display: grid; gap: 18px;
      position: sticky; top: 96px;
    }
    @media (max-width: 900px) { .contact-side { position: static; } }
    .contact-title { font-family: var(--f-display); font-size: 22px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .contact-lead { color: oklch(0.82 0.02 260); font-size: 14.5px; line-height: 1.6; margin: 0 0 6px; }
    .contact-row { display: grid; gap: 4px; }
    .contact-row .label { font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gold); }
    .contact-row .value { font-size: 14px; color: oklch(0.88 0.015 260); line-height: 1.5; }
    .contact-row .value a { color: var(--gold); }
    .contact-row .value a:hover { text-decoration: underline; }
  `],
})
export class ContactFormBlockComponent {
  @Input() data?: ContactFormContent;

  private fb = inject(FormBuilder);
  private contactService = inject(ContactService);

  sending = signal(false);
  statusMessage = signal<string | null>(null);
  statusTone = signal<'success' | 'error'>('success');

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(140)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(220)]],
    company: [''],
    message: ['', [Validators.required, Validators.maxLength(4000)]],
  });

  telHref(): string { return (this.data?.sidePhone || '').replace(/[^+\d]/g, ''); }

  submit() {
    if (this.form.invalid) return;
    this.sending.set(true);
    this.statusMessage.set(null);
    this.contactService.submit(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset();
        this.statusTone.set('success');
        this.statusMessage.set('Thanks — we will reply within one working day.');
        this.sending.set(false);
      },
      error: () => {
        this.statusTone.set('error');
        this.statusMessage.set('Something went wrong. Please try again or email us directly.');
        this.sending.set(false);
      },
    });
  }
}
