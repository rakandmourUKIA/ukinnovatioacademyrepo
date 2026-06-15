import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogService, ApiCourse } from '../../core/services/catalog.service';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';
import { CustomerAuthService } from '../../core/customer-auth/customer-auth.service';
import { EnrollmentsService } from '../../core/customer-auth/enrollments.service';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, SafeHtmlPipe],
  template: `
    @if (loading()) {
      <section class="page-intro"><div class="wrap"><p class="muted">Loading…</p></div></section>
    } @else if (!course()) {
      <section class="page-intro">
        <div class="wrap">
          <span class="eyebrow">Not found</span>
          <h1>This course could not be found.</h1>
          <p>The course may have been removed or the link is wrong. <a routerLink="/courses">Back to all courses</a>.</p>
        </div>
      </section>
    } @else {
      <!-- HERO -->
      <section class="cd-hero">
        <div class="wrap cd-hero-grid">
          <div class="cd-hero-copy">
            <span class="eyebrow">{{ course()!.category }}</span>
            <h1>{{ course()!.title }}</h1>
            @if (course()!.tagline) {
              <p class="lead">{{ course()!.tagline }}</p>
            }
            <div class="meta">
              <span class="meta-item">
                <span class="k">Duration</span>
                <span class="v">{{ durationLabel() }}</span>
              </span>
              <span class="meta-item">
                <span class="k">Investment</span>
                <span class="v">{{ priceLabel() }}</span>
              </span>
              @if (course()!.isFeatured) {
                <span class="featured-pill">★ Featured</span>
              }
            </div>
            <div class="cd-actions">
              <button type="button" class="btn btn-primary btn-lg" (click)="enroll()" [disabled]="enrolling()">
                {{ enrollButtonLabel() }}
              </button>
              <a class="btn btn-ghost btn-lg" href="#enquire">Enquire</a>
              <a class="btn btn-ghost btn-lg" routerLink="/courses">All courses</a>
            </div>
            @if (enrollStatus()) {
              <p class="cd-enroll-status" [class.ok]="enrollStatusTone() === 'ok'" [class.err]="enrollStatusTone() === 'err'">
                {{ enrollStatus() }}
              </p>
            }
          </div>

          <div class="cd-hero-image">
            @if (course()!.imageUrl) {
              <img [src]="course()!.imageUrl" [alt]="course()!.title" />
            } @else {
              <div class="cd-hero-fallback">{{ glyph() }}</div>
            }
          </div>
        </div>
      </section>

      <!-- DESCRIPTION (only shown when there is meaningful content beyond the tagline) -->
      @if (hasDescription()) {
        <section class="cd-desc">
          <div class="wrap">
            <span class="eyebrow">About this programme</span>
            <div class="rich-block cd-description" [innerHTML]="course()!.summary | safeHtml"></div>
          </div>
        </section>
      }

      <!-- ENQUIRY FORM (now the prominent middle/main CTA) -->
      <section id="enquire" class="cd-enquiry">
        <div class="wrap cd-enquiry-grid">
          <div class="cd-enquiry-copy">
            <span class="eyebrow" style="color:var(--gold)">Enquire about this course</span>
            <h2>Tell us about <em>your team.</em></h2>
            <p>Share a few details and we will get back to you within one working day with cohort dates, a tailored programme outline and pricing options.</p>
            <div class="cd-enquiry-direct">
              <span>Or contact us directly</span>
              <a href="mailto:Info&#64;ukinnovationacademy.co.uk">Info&#64;ukinnovationacademy.co.uk</a>
            </div>
          </div>

          <form class="cd-enquiry-form" [formGroup]="form" (ngSubmit)="submit()">
            <div class="cd-enquiry-context">
              <span class="cdec-label">Enquiring about</span>
              <span class="cdec-title">{{ course()!.title }}</span>
              <span class="cdec-meta">
                <span>{{ course()!.category }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ durationLabel() }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ priceLabel() }}</span>
              </span>
            </div>

            <div class="field">
              <label for="name">Name</label>
              <input id="name" formControlName="name" autocomplete="name" />
            </div>
            <div class="field">
              <label for="email">Work email</label>
              <input id="email" type="email" formControlName="email" autocomplete="email" />
            </div>
            <div class="field">
              <label for="phone">Contact number</label>
              <input id="phone" type="tel" formControlName="phone" autocomplete="tel" />
            </div>
            <div class="field">
              <label for="message">Remark</label>
              <textarea id="message" rows="4" formControlName="message" placeholder="Anything specific you'd like to know about this course?"></textarea>
            </div>
            <button type="submit" class="btn btn-gold btn-lg" [disabled]="form.invalid || sending()">
              {{ sending() ? 'Sending…' : 'Submit enquiry' }}
            </button>
            @if (statusMessage()) {
              <p class="status" [class.error]="statusTone() === 'error'">{{ statusMessage() }}</p>
            }
          </form>
        </div>
      </section>
    }
  `,
  styles: [`
    .page-intro { padding: clamp(48px, 7vw, 104px) 0 clamp(28px, 4vw, 48px); }
    .page-intro h1 { font-size: clamp(36px, 5vw, 64px); margin: 18px 0 12px; font-weight: 500; }
    .page-intro p { color: var(--ink-2); }
    .muted { color: var(--ink-3); }

    /* HERO */
    .cd-hero {
      padding: clamp(40px, 6vw, 88px) 0 clamp(32px, 4vw, 64px);
      background: var(--bg-2);
      border-bottom: 1px solid var(--line-2);
    }
    .cd-hero-grid {
      display: grid; grid-template-columns: 1.15fr 0.85fr;
      gap: clamp(32px, 4vw, 64px); align-items: center;
    }
    @media (max-width: 900px) { .cd-hero-grid { grid-template-columns: 1fr; } }

    .cd-hero-copy h1 {
      font-family: var(--f-display);
      font-size: clamp(36px, 5.2vw, 64px);
      line-height: 1.05;
      letter-spacing: -0.03em;
      font-weight: 500;
      margin: 16px 0 18px;
      max-width: 18ch;
      color: var(--ink);
    }
    .cd-hero-copy .lead {
      color: var(--ink-2);
      font-size: clamp(16px, 1.5vw, 19px);
      line-height: 1.55;
      margin: 0 0 24px;
      max-width: 56ch;
    }
    .meta {
      display: flex; gap: 28px; flex-wrap: wrap;
      padding: 16px 0; margin-bottom: 24px;
      border-top: 1px solid var(--line);
      border-bottom: 1px solid var(--line);
    }
    .meta-item { display: flex; flex-direction: column; gap: 4px; }
    .meta-item .k {
      font-family: var(--f-mono); font-size: 10.5px;
      letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-3);
    }
    .meta-item .v {
      font-family: var(--f-display); font-size: 18px;
      font-weight: 500; letter-spacing: -0.01em; color: var(--ink);
    }
    .featured-pill {
      align-self: center;
      background: color-mix(in oklab, var(--gold) 22%, white);
      color: var(--gold-deep);
      font-family: var(--f-mono); font-size: 11px;
      letter-spacing: 0.08em; text-transform: uppercase;
      padding: 6px 12px; border-radius: 999px;
    }
    .cd-actions { display: flex; gap: 12px; flex-wrap: wrap; }

    .cd-hero-image {
      aspect-ratio: 16 / 9;
      border-radius: 18px;
      overflow: hidden;
      background: linear-gradient(160deg, oklch(0.24 0.07 260), oklch(0.14 0.04 260));
      position: relative;
    }
    /* cover — image fills the 16:9 container edge-to-edge. Eliminates the dark
       letterbox bars that previously appeared when an upload's aspect ratio
       didn't match 16:9. Trade-off: portrait / square uploads get cropped to
       fit. Admin upload guidance: 1920x1080 (or any 16:9 landscape) → no crop.
       Anything 16:9-ish (e.g. 1600x900, 1280x720) is also safe. */
    .cd-hero-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .cd-hero-fallback {
      position: absolute; inset: 0;
      display: grid; place-items: center;
      font-family: var(--f-display); font-size: clamp(72px, 12vw, 160px);
      font-weight: 500; letter-spacing: -0.05em;
      color: var(--gold); opacity: 0.85;
    }

    /* DESCRIPTION — full-width clean block, only when there's real content */
    .cd-desc {
      padding: clamp(36px, 5vw, 72px) 0;
    }
    .cd-desc .eyebrow { margin-bottom: 18px; }
    .cd-description {
      font-size: 16.5px; color: var(--ink-2); line-height: 1.7; max-width: 72ch;
      overflow-wrap: break-word; min-width: 0;
    }
    .cd-description p { margin: 0 0 16px; max-width: 100%; }
    .cd-description p:last-child { margin-bottom: 0; }
    .cd-description h2, .cd-description h3 { color: var(--ink); margin: 24px 0 10px; line-height: 1.2; font-family: var(--f-display); font-weight: 500; }
    .cd-description h2 { font-size: 26px; letter-spacing: -0.02em; }
    .cd-description h3 { font-size: 20px; letter-spacing: -0.015em; }
    .cd-description ul, .cd-description ol { padding-left: 1.4em; margin: 0 0 16px; }
    .cd-description li { margin: 0 0 6px; }
    .cd-description a { color: var(--primary); text-decoration: underline; }
    .cd-description blockquote {
      border-left: 3px solid var(--gold);
      padding: 4px 0 4px 16px;
      margin: 16px 0; color: var(--ink); font-style: italic;
    }

    /* ENQUIRY — white panel for clear contrast with the tinted hero above */
    .cd-enquiry {
      padding: clamp(40px, 6vw, 88px) 0;
      background: white;
      border-top: 1px solid var(--line-2);
    }
    .cd-enquiry-grid {
      display: grid; grid-template-columns: 0.9fr 1.1fr;
      gap: clamp(32px, 4vw, 64px); align-items: start;
    }
    @media (max-width: 900px) { .cd-enquiry-grid { grid-template-columns: 1fr; } }
    .cd-enquiry-copy h2 {
      font-family: var(--f-display);
      font-size: clamp(28px, 3.5vw, 44px);
      letter-spacing: -0.025em; line-height: 1.08;
      margin: 14px 0 16px; font-weight: 500;
    }
    .cd-enquiry-copy h2 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .cd-enquiry-copy p { color: var(--ink-2); font-size: 15.5px; line-height: 1.6; margin: 0 0 24px; max-width: 50ch; }
    .cd-enquiry-direct {
      display: grid; gap: 4px;
      padding: 16px 18px; border-radius: 12px;
      background: var(--bg); border: 1px solid var(--line);
      font-size: 13.5px;
    }
    .cd-enquiry-direct span { color: var(--ink-3); }
    .cd-enquiry-direct a { color: var(--primary); font-weight: 500; }

    .cd-enquiry-form {
      background: white; border: 1px solid var(--line);
      border-radius: 18px; padding: clamp(24px, 3vw, 36px);
      display: grid; gap: 16px;
      box-shadow: 0 30px 60px -40px rgba(15, 25, 60, 0.18);
    }
    .cd-enquiry-form .field input,
    .cd-enquiry-form .field textarea { background: var(--bg-2); }
    .cd-enquiry-context {
      display: grid; gap: 6px;
      padding: 16px 18px;
      background: var(--ink);
      color: white;
      border-radius: 12px;
      margin-bottom: 6px;
      position: relative; overflow: hidden;
    }
    .cd-enquiry-context::before {
      content: ""; position: absolute;
      inset: -30% -20% auto auto;
      width: 50%; aspect-ratio: 1;
      background: radial-gradient(circle, color-mix(in oklab, var(--gold) 25%, transparent), transparent 65%);
      pointer-events: none;
    }
    .cdec-label {
      font-family: var(--f-mono); font-size: 10px;
      letter-spacing: 0.16em; text-transform: uppercase;
      color: var(--gold);
      position: relative;
    }
    .cdec-title {
      font-family: var(--f-display);
      font-size: 19px; font-weight: 500;
      letter-spacing: -0.015em; line-height: 1.2;
      color: white;
      position: relative;
    }
    .cdec-meta {
      display: flex; gap: 8px; flex-wrap: wrap;
      color: oklch(0.78 0.02 260);
      font-size: 12.5px;
      font-family: var(--f-mono); letter-spacing: 0.04em;
      position: relative;
    }
    .cdec-meta > span[aria-hidden] { color: oklch(0.5 0.02 260); }
    .field { display: grid; gap: 6px; }
    .field label {
      font-family: var(--f-mono); font-size: 11px;
      letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-3);
    }
    .field input, .field textarea {
      background: var(--bg); border: 1px solid var(--line);
      border-radius: 10px; padding: 12px 14px;
      font: inherit; font-size: 14.5px; color: var(--ink);
      outline: none; transition: border-color 0.12s, box-shadow 0.12s;
    }
    .field input:focus, .field textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
    }
    .field textarea { resize: vertical; min-height: 110px; }
    .cd-enquiry-form button[disabled] { opacity: 0.6; cursor: not-allowed; }
    .cd-enquiry-form .status { margin: 0; font-size: 14px; color: var(--gold-deep); }
    .cd-enquiry-form .status.error { color: oklch(0.5 0.18 25); }

    .cd-enroll-status {
      margin: 14px 0 0;
      padding: 10px 14px; border-radius: 10px;
      font-size: 13.5px; line-height: 1.5;
      max-width: 60ch;
    }
    .cd-enroll-status.ok  { background: color-mix(in oklab, var(--gold) 14%, white); color: var(--gold-deep); border: 1px solid color-mix(in oklab, var(--gold) 30%, white); }
    .cd-enroll-status.err { background: color-mix(in oklab, oklch(0.65 0.18 25) 10%, white); color: oklch(0.45 0.18 25); border: 1px solid color-mix(in oklab, oklch(0.65 0.18 25) 22%, white); }
  `],
})
export class CourseDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private catalog = inject(CatalogService);
  private fb = inject(FormBuilder);
  private customerAuth = inject(CustomerAuthService);
  private enrollments = inject(EnrollmentsService);

  loading = signal(true);
  course = signal<ApiCourse | null>(null);
  sending = signal(false);
  statusMessage = signal<string | null>(null);
  statusTone = signal<'success' | 'error'>('success');

  enrolling = signal(false);
  enrollStatus = signal<string | null>(null);
  enrollStatusTone = signal<'ok' | 'err'>('ok');
  /** Once enrolled / requested, label changes to "View in dashboard". */
  private justEnrolled = signal(false);

  enrollButtonLabel(): string {
    if (this.enrolling()) return 'Sending…';
    if (this.justEnrolled()) return 'View in dashboard →';
    return this.customerAuth.isAuthenticated() ? 'Request enrolment' : 'Sign in to enrol';
  }

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(140)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(220)]],
    phone: ['', [Validators.required, Validators.maxLength(60)]],
    message: ['', [Validators.required, Validators.maxLength(4000)]],
  });

  durationLabel(): string {
    const h = this.course()?.durationHours ?? 0;
    if (h > 0 && h % 8 === 0) {
      const d = h / 8;
      return `${d} day${d > 1 ? 's' : ''}`;
    }
    return `${h} hrs`;
  }

  priceLabel(): string {
    const c = this.course();
    if (!c) return '';
    const show = c.showPrice !== false;
    if (!show || c.price <= 0) return 'On enquiry';
    return '£' + Math.round(c.price).toLocaleString('en-GB');
  }

  glyph(): string {
    const c = this.course();
    if (!c) return '';
    const words = c.category.replace(/&/g, ' ').split(/\s+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return c.title.slice(0, 2).toUpperCase();
  }

  /** Show the full description section only when it has substantial content
   *  beyond the tagline — keeps short, one-liner courses from feeling padded. */
  hasDescription(): boolean {
    const c = this.course();
    if (!c) return false;
    const plain = (c.summary || '').replace(/<[^>]+>/g, '').trim();
    if (plain.length === 0) return false;
    // Treat short single-line copy that mirrors the tagline as not worth a section
    const tagline = (c.tagline || '').trim().toLowerCase();
    if (tagline && plain.toLowerCase() === tagline) return false;
    return plain.length >= 80;
  }

  ngOnInit() {
    this.route.paramMap.subscribe((p) => {
      const slug = p.get('slug') || '';
      this.loading.set(true);
      this.course.set(null);
      this.catalog.courseBySlug(slug).subscribe({
        next: (c) => { this.course.set(c); this.loading.set(false); },
        error: () => { this.course.set(null); this.loading.set(false); },
      });
    });
  }

  submit() {
    const c = this.course();
    if (!c || this.form.invalid) return;
    this.sending.set(true);
    this.statusMessage.set(null);
    this.catalog.submitCourseEnquiry(c.slug, this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset();
        this.statusTone.set('success');
        this.statusMessage.set('Thanks — we will get back to you within one working day.');
        this.sending.set(false);
      },
      error: (err) => {
        this.statusTone.set('error');
        this.statusMessage.set('Sorry — ' + (err?.error?.message || err.message || 'something went wrong.'));
        this.sending.set(false);
      },
    });
  }

  /**
   * Request enrolment in this course. Anonymous visitors are sent to /login
   * with a returnUrl so they come straight back here after authenticating.
   */
  enroll() {
    const c = this.course();
    if (!c) return;

    // If we already submitted in this visit, the button should jump to the dashboard.
    if (this.justEnrolled()) {
      this.router.navigate(['/dashboard']);
      return;
    }

    if (!this.customerAuth.isAuthenticated()) {
      const returnUrl = `/courses/${c.slug}`;
      this.router.navigate(['/login'], { queryParams: { returnUrl } });
      return;
    }

    this.enrolling.set(true);
    this.enrollStatus.set(null);
    this.enrollments.request(c.slug).subscribe({
      next: () => {
        this.enrolling.set(false);
        this.justEnrolled.set(true);
        this.enrollStatusTone.set('ok');
        this.enrollStatus.set('Enrolment requested — the team will review and respond. Track it in your dashboard.');
      },
      error: (err) => {
        this.enrolling.set(false);
        this.enrollStatusTone.set('err');
        this.enrollStatus.set(err?.error?.message || 'Could not submit enrolment. Please try again.');
      },
    });
  }
}
