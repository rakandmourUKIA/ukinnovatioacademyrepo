import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../core/services/contact.service';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Contact & Enquiries',
  'intro.titleLine1': 'Plan training for',
  'intro.titleLine2': 'your team.',
  'intro.lead': "Tell us about your role and what you'd like to achieve — we'll send back a tailored programme outline within one working day.",
  'side.title': 'Engage With',
  'side.titleAccent': 'UKIA',
  'side.lead': 'We welcome conversations with institutional leaders, senior executives, and decision-makers ready to invest in transformational excellence. Our team is available to discuss bespoke partnership arrangements, programme design, strategic advisory, and institutional engagement across all service areas.',
  'side.location': 'Oxford, OX4 4GP, United Kingdom',
  'side.email': 'Info@ukinnovationacademy.co.uk',
  'side.phone': '+44 7466 818 164',
  'side.website': 'ukinnovationacademy.co.uk',
  'side.recognition': 'Official Cisco Networking Academy Partner',
};

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, CustomSectionsComponent, SafeHtmlPipe],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">{{ c('intro.eyebrow') }}</span>
        <h1>
          <span class="rich-inline" [innerHTML]="c('intro.titleLine1') | safeHtml"></span>
          <span class="rich-inline" [innerHTML]="c('intro.titleLine2') | safeHtml"></span>
        </h1>
        <div class="rich-block" [innerHTML]="c('intro.lead') | safeHtml"></div>
      </div>
    </section>

    <section>
      <div class="wrap contact-grid">
        <form class="contact-form" [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label for="name">Name</label>
            <input id="name" formControlName="name" autocomplete="name" />
          </div>
          <div class="field">
            <label for="email">Work email</label>
            <input id="email" type="email" formControlName="email" autocomplete="email" />
          </div>
          <div class="field">
            <label for="company">Company</label>
            <input id="company" formControlName="company" autocomplete="organization" />
          </div>
          <div class="field">
            <label for="message">What would you like to achieve?</label>
            <textarea id="message" rows="6" formControlName="message"></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-lg" [disabled]="form.invalid || isSubmitting()">
            {{ isSubmitting() ? 'Sending…' : 'Send message' }}
          </button>
          @if (statusMessage()) {
            <p class="status" [class.error]="statusTone() === 'error'">{{ statusMessage() }}</p>
          }
        </form>

        <aside class="contact-side">
          <h3 class="contact-title">
            <span class="rich-inline" [innerHTML]="c('side.title') | safeHtml"></span>
            <span class="rich-inline" [innerHTML]="c('side.titleAccent') | safeHtml"></span>
          </h3>
          <div class="contact-lead rich-block" [innerHTML]="c('side.lead') | safeHtml"></div>
          <div class="contact-row">
            <span class="label">Location</span>
            <span class="value">{{ c('side.location') }}</span>
          </div>
          <div class="contact-row">
            <span class="label">Email</span>
            <span class="value"><a [href]="'mailto:' + c('side.email')">{{ c('side.email') }}</a></span>
          </div>
          <div class="contact-row">
            <span class="label">Telephone</span>
            <span class="value"><a [href]="'tel:' + telHref()">{{ c('side.phone') }}</a></span>
          </div>
          <div class="contact-row">
            <span class="label">Website</span>
            <span class="value"><a [href]="'https://' + c('side.website')" target="_blank" rel="noopener">{{ c('side.website') }}</a></span>
          </div>
          <div class="contact-row">
            <span class="label">Recognition</span>
            <span class="value">{{ c('side.recognition') }}</span>
          </div>
        </aside>
      </div>
    </section>

    <app-custom-sections [data]="c('_sections')" />
  `,
  styles: [`
    .page-intro {
      padding: clamp(40px, 6vw, 88px) 0 clamp(32px, 4vw, 56px);
    }
    .page-intro h1 {
      font-size: clamp(40px, 5vw, 72px);
      line-height: 1.04;
      letter-spacing: -0.03em;
      margin: 18px 0 18px;
      font-weight: 400;
      max-width: 16ch;
    }
    .page-intro h1 em { font-style: italic; font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 60ch; font-size: 17px; margin: 0; }

    .contact-grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: clamp(32px, 4vw, 64px);
      align-items: start;
    }
    @media (max-width: 900px) { .contact-grid { grid-template-columns: 1fr; } }

    .contact-form {
      background: var(--bg);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: clamp(28px, 3vw, 40px);
      display: grid;
      gap: 18px;
    }
    .field { display: grid; gap: 8px; }
    .field label {
      font-family: var(--f-mono);
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ink-3);
    }
    .field input,
    .field textarea {
      background: white;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px 14px;
      font: inherit;
      color: var(--ink);
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .field input:focus,
    .field textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
    }
    .field textarea { resize: vertical; min-height: 132px; }
    button[disabled] { opacity: 0.6; cursor: not-allowed; }
    .status {
      color: var(--gold-deep);
      font-size: 14px;
      margin: 0;
    }
    .status.error { color: oklch(0.5 0.18 25); }

    .contact-side {
      background: var(--ink);
      color: white;
      border-radius: 18px;
      padding: clamp(28px, 3vw, 40px);
      display: grid;
      gap: 18px;
      position: sticky;
      top: 96px;
    }
    @media (max-width: 900px) { .contact-side { position: static; } }
    .contact-side h3 {
      font-family: var(--f-display);
      font-size: 22px;
      font-weight: 500;
      letter-spacing: -0.02em;
      margin: 0 0 6px;
    }
    .contact-row { display: grid; gap: 4px; }
    .contact-row .label {
      font-family: var(--f-mono);
      font-size: 10px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--gold);
    }
    .contact-row .value {
      font-size: 14px;
      color: oklch(0.88 0.015 260);
      line-height: 1.5;
    }
    .contact-row .value a { color: var(--gold); }
    .contact-row .value a:hover { text-decoration: underline; }
    .contact-title {
      font-family: var(--f-display);
      font-size: clamp(26px, 3vw, 36px);
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.05;
      margin: 0 0 4px;
      color: #fff;
    }
    .contact-title em { font-style: italic; font-weight: 500; color: var(--gold); }
    .contact-lead {
      color: oklch(0.82 0.02 260);
      font-size: 14.5px;
      line-height: 1.6;
      margin: 0 0 6px;
    }
  `],
})
export class ContactComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly contactService = inject(ContactService);
  private readonly pages = inject(PageContentService);

  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }
  telHref(): string { return (this.c('side.phone') || '').replace(/[^+\d]/g, ''); }

  readonly isSubmitting = signal(false);
  readonly statusMessage = signal<string | null>(null);
  readonly statusTone = signal<'success' | 'error'>('success');

  ngOnInit() { this.pages.get('contact').subscribe((c) => this.content.set(c)); }

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(140)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(220)]],
    company: [''],
    message: ['', [Validators.required, Validators.maxLength(4000)]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.isSubmitting.set(true);
    this.statusMessage.set(null);

    this.contactService.submit(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset();
        this.statusTone.set('success');
        this.statusMessage.set('Thanks — we will reply within one working day.');
        this.isSubmitting.set(false);
      },
      error: () => {
        this.statusTone.set('error');
        this.statusMessage.set('Something went wrong. Please try again or email admissions@ukinnovationacademy.co.uk.');
        this.isSubmitting.set(false);
      },
    });
  }
}
