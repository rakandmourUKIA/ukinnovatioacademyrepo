import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogService, ApiCourse } from '../../core/services/catalog.service';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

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
              <a class="btn btn-primary btn-lg" href="#enquire">Enquire about this course</a>
              <a class="btn btn-ghost btn-lg" routerLink="/courses">All courses</a>
            </div>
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

      <!-- DESCRIPTION -->
      <section class="cd-body">
        <div class="wrap cd-body-grid">
          <div>
            <span class="eyebrow">About this programme</span>
            <h2><em>What you will learn.</em></h2>
            <div class="rich-block cd-description" [innerHTML]="course()!.summary | safeHtml"></div>
          </div>
          <aside class="cd-side">
            <div class="cd-side-card">
              <span class="eyebrow" style="color:var(--gold)">At a glance</span>
              <div class="cd-stat">
                <span class="k">Category</span>
                <span class="v">{{ course()!.category }}</span>
              </div>
              <div class="cd-stat">
                <span class="k">Duration</span>
                <span class="v">{{ durationLabel() }}</span>
              </div>
              <div class="cd-stat">
                <span class="k">Investment</span>
                <span class="v price">{{ priceLabel() }}</span>
              </div>
              <a class="btn btn-gold btn-lg" href="#enquire" style="width:100%;margin-top:8px">Enquire now</a>
            </div>
          </aside>
        </div>
      </section>

      <!-- ENQUIRY FORM -->
      <section id="enquire" class="cd-enquiry">
        <div class="wrap cd-enquiry-grid">
          <div class="cd-enquiry-copy">
            <span class="eyebrow" style="color:var(--gold)">Enquire about this course</span>
            <h2>Tell us about <em>your team.</em></h2>
            <p>Share a few details and we will get back to you within one working day with cohort dates, a tailored programme outline and pricing options.</p>
            <div class="cd-enquiry-direct">
              <span>Or contact us directly:</span>
              <a href="mailto:Info&#64;ukinnovationacademy.co.uk">Info&#64;ukinnovationacademy.co.uk</a>
            </div>
          </div>

          <form class="cd-enquiry-form" [formGroup]="form" (ngSubmit)="submit()">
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
      aspect-ratio: 4 / 3;
      border-radius: 18px;
      overflow: hidden;
      background: linear-gradient(160deg, oklch(0.24 0.07 260), oklch(0.14 0.04 260));
      position: relative;
    }
    .cd-hero-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .cd-hero-fallback {
      position: absolute; inset: 0;
      display: grid; place-items: center;
      font-family: var(--f-display); font-size: clamp(72px, 12vw, 160px);
      font-weight: 500; letter-spacing: -0.05em;
      color: var(--gold); opacity: 0.85;
    }

    /* DESCRIPTION */
    .cd-body { padding: clamp(40px, 6vw, 88px) 0; }
    .cd-body-grid {
      display: grid; grid-template-columns: 1.5fr 1fr;
      gap: clamp(32px, 4vw, 64px); align-items: start;
    }
    @media (max-width: 900px) { .cd-body-grid { grid-template-columns: 1fr; } }
    .cd-body h2 {
      font-family: var(--f-display);
      font-size: clamp(30px, 3.6vw, 48px);
      letter-spacing: -0.025em; line-height: 1.05; margin: 14px 0 26px;
      font-weight: 500;
    }
    .cd-body h2 em { font-style: italic; font-weight: 400; color: var(--gold-deep); }
    .cd-description { font-size: 16px; color: var(--ink-2); line-height: 1.7; max-width: 70ch; }
    .cd-description p { margin: 0 0 16px; }
    .cd-description p:last-child { margin-bottom: 0; }
    .cd-description h2, .cd-description h3 { color: var(--ink); margin: 24px 0 10px; line-height: 1.2; }
    .cd-description ul, .cd-description ol { padding-left: 1.4em; margin: 0 0 16px; }
    .cd-description li { margin: 0 0 6px; }
    .cd-description a { color: var(--primary); text-decoration: underline; }
    .cd-description blockquote {
      border-left: 3px solid var(--gold);
      padding: 4px 0 4px 16px;
      margin: 16px 0; color: var(--ink); font-style: italic;
    }

    .cd-side { position: sticky; top: 96px; }
    @media (max-width: 900px) { .cd-side { position: static; } }
    .cd-side-card {
      background: var(--ink); color: white;
      border-radius: 18px; padding: 28px 30px;
      display: grid; gap: 14px;
      position: relative; overflow: hidden;
    }
    .cd-side-card::before {
      content: ""; position: absolute; inset: -20% -20% auto auto;
      width: 60%; aspect-ratio: 1;
      background: radial-gradient(circle, color-mix(in oklab, var(--gold) 25%, transparent), transparent 65%);
      pointer-events: none;
    }
    .cd-stat { display: grid; gap: 4px; position: relative; }
    .cd-stat .k {
      font-family: var(--f-mono); font-size: 10px;
      letter-spacing: 0.14em; text-transform: uppercase;
      color: oklch(0.72 0.03 260);
    }
    .cd-stat .v { font-size: 15px; color: white; }
    .cd-stat .v.price { font-family: var(--f-display); font-size: 30px; letter-spacing: -0.02em; color: var(--gold); }

    /* ENQUIRY */
    .cd-enquiry {
      padding: clamp(40px, 6vw, 88px) 0;
      background: var(--bg-2);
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
    }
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
  `],
})
export class CourseDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private catalog = inject(CatalogService);
  private fb = inject(FormBuilder);

  loading = signal(true);
  course = signal<ApiCourse | null>(null);
  sending = signal(false);
  statusMessage = signal<string | null>(null);
  statusTone = signal<'success' | 'error'>('success');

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
}
