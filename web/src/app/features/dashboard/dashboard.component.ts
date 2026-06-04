import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CustomerAuthService } from '../../core/customer-auth/customer-auth.service';
import { EnrollmentsService, EnrollmentDto } from '../../core/customer-auth/enrollments.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  template: `
    <section class="dash-hero">
      <div class="wrap">
        <span class="eyebrow">My account</span>
        <h1>Hi, <em>{{ customer()?.name || 'there' }}.</em></h1>
        <p class="lead">Your enrolment requests and any coupon codes the team has issued live here.</p>
        <div class="dash-actions">
          <a class="btn btn-primary btn-lg" routerLink="/courses">Browse courses</a>
          <button class="btn btn-ghost btn-lg" type="button" (click)="signOut()">Sign out</button>
        </div>
      </div>
    </section>

    <section class="dash-list">
      <div class="wrap">
        <header class="dash-head">
          <span class="eyebrow">Your enrolments</span>
          <h2>{{ enrollments().length }} {{ enrollments().length === 1 ? 'request' : 'requests' }}</h2>
        </header>

        @if (loading()) {
          <p class="muted">Loading…</p>
        } @else if (enrollments().length === 0) {
          <div class="dash-empty">
            <div class="dash-empty-icon">📚</div>
            <h3>No enrolments yet</h3>
            <p>Find a course you like and click <b>Request enrolment</b>. Your request will appear here once you submit it.</p>
            <a class="btn btn-primary btn-lg" routerLink="/courses">Browse courses</a>
          </div>
        } @else {
          <div class="dash-grid">
            @for (e of enrollments(); track e.id) {
              <article class="enr" [attr.data-status]="e.status">
                <header class="enr-head">
                  <span class="enr-pill" [attr.data-status]="e.status">{{ statusLabel(e.status) }}</span>
                  <span class="enr-meta">Requested {{ e.createdAtUtc | date:'mediumDate' }}</span>
                </header>
                <h3><a [routerLink]="['/courses', e.courseSlug]">{{ e.courseTitle }}</a></h3>
                @if (e.message) { <p class="enr-msg"><span class="lbl">Your note</span>{{ e.message }}</p> }

                @if (e.status === 'approved' && e.couponCode) {
                  <div class="enr-coupon">
                    <span class="lbl">Coupon code</span>
                    <code>{{ e.couponCode }}</code>
                    <button class="copy" type="button" (click)="copy(e.couponCode)" title="Copy to clipboard">
                      {{ copied() === e.couponCode ? 'Copied ✓' : 'Copy' }}
                    </button>
                  </div>
                }
                @if (e.adminNote) {
                  <p class="enr-note"><span class="lbl">Note from the team</span>{{ e.adminNote }}</p>
                }
                @if (e.status === 'rejected') {
                  <button class="btn btn-ghost btn-sm" (click)="reapply(e)">Request again</button>
                }
              </article>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .dash-hero {
      padding: clamp(56px, 8vw, 112px) 0 clamp(32px, 4vw, 64px);
      background:
        radial-gradient(circle at 90% 0%, color-mix(in oklab, var(--gold) 14%, transparent), transparent 55%),
        radial-gradient(circle at 0% 100%, color-mix(in oklab, var(--primary) 12%, transparent), transparent 55%),
        var(--bg);
    }
    .dash-hero h1 {
      font-family: var(--f-display);
      font-size: clamp(40px, 5.4vw, 72px);
      line-height: 1.05; letter-spacing: -0.035em; font-weight: 400;
      margin: 16px 0 12px;
    }
    .dash-hero h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .dash-hero .lead { color: var(--ink-2); font-size: clamp(16px, 1.4vw, 19px); max-width: 56ch; margin: 0 0 28px; }
    .dash-actions { display: flex; flex-wrap: wrap; gap: 12px; }

    .dash-list { padding: clamp(40px, 6vw, 88px) 0; }
    .dash-head { display: flex; justify-content: space-between; align-items: end; gap: 16px; margin-bottom: 28px; }
    .dash-head h2 { font-family: var(--f-display); font-size: clamp(24px, 2.6vw, 34px); font-weight: 500; letter-spacing: -0.02em; margin: 6px 0 0; }
    .muted { color: var(--ink-3); }

    .dash-empty {
      background: white; border: 1px dashed var(--line); border-radius: 18px;
      padding: clamp(48px, 6vw, 80px) clamp(24px, 4vw, 56px);
      text-align: center; display: grid; gap: 12px; justify-items: center;
    }
    .dash-empty-icon { font-size: 44px; }
    .dash-empty h3 { font-family: var(--f-display); font-size: 22px; font-weight: 500; margin: 0; }
    .dash-empty p { color: var(--ink-3); max-width: 50ch; margin: 0; line-height: 1.55; }

    .dash-grid {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px;
    }
    @media (max-width: 800px) { .dash-grid { grid-template-columns: 1fr; } }

    .enr {
      background: white; border: 1px solid var(--line); border-radius: 16px;
      padding: 24px 26px; display: grid; gap: 12px;
      box-shadow: 0 24px 56px -36px rgba(15, 25, 60, 0.08);
    }
    .enr-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .enr-pill {
      font-family: var(--f-mono); font-size: 10.5px; letter-spacing: 0.12em;
      text-transform: uppercase; padding: 4px 10px; border-radius: 999px;
      background: var(--bg-2); color: var(--ink-2); border: 1px solid var(--line);
    }
    .enr-pill[data-status="approved"] { background: color-mix(in oklab, var(--gold) 18%, white); color: var(--gold-deep); border-color: color-mix(in oklab, var(--gold) 30%, white); }
    .enr-pill[data-status="rejected"] { background: color-mix(in oklab, oklch(0.65 0.18 25) 10%, white); color: oklch(0.45 0.18 25); border-color: color-mix(in oklab, oklch(0.65 0.18 25) 22%, white); }
    .enr-pill[data-status="pending"]  { background: color-mix(in oklab, var(--primary) 8%, white); color: var(--primary); border-color: color-mix(in oklab, var(--primary) 25%, white); }
    .enr-meta { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.06em; color: var(--ink-3); }
    .enr h3 { font-family: var(--f-display); font-size: 20px; font-weight: 500; letter-spacing: -0.015em; margin: 0; }
    .enr h3 a { color: var(--ink); }
    .enr h3 a:hover { color: var(--primary); }
    .enr-msg, .enr-note { color: var(--ink-2); font-size: 14px; line-height: 1.55; margin: 0; }
    .enr-msg .lbl, .enr-note .lbl, .enr-coupon .lbl {
      display: block;
      font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--ink-3); margin-bottom: 4px;
    }
    .enr-coupon {
      display: grid; gap: 6px;
      background: var(--ink); color: white;
      padding: 14px 18px; border-radius: 12px;
      position: relative; overflow: hidden;
    }
    .enr-coupon::before {
      content: ""; position: absolute; inset: -40% -20% auto auto;
      width: 50%; aspect-ratio: 1;
      background: radial-gradient(circle, color-mix(in oklab, var(--gold) 25%, transparent), transparent 65%);
      pointer-events: none;
    }
    .enr-coupon .lbl { color: var(--gold); }
    .enr-coupon code {
      font-family: var(--f-mono); font-size: 18px; letter-spacing: 0.08em;
      color: white; position: relative;
    }
    .enr-coupon .copy {
      position: absolute; right: 14px; top: 14px;
      background: color-mix(in oklab, white 12%, transparent);
      border: 1px solid color-mix(in oklab, white 24%, transparent);
      color: white; font-size: 11.5px;
      padding: 4px 12px; border-radius: 999px;
      cursor: pointer; transition: background 0.12s;
    }
    .enr-coupon .copy:hover { background: color-mix(in oklab, white 22%, transparent); }
  `],
})
export class DashboardComponent implements OnInit {
  private auth = inject(CustomerAuthService);
  private enrollmentsService = inject(EnrollmentsService);
  private router = inject(Router);

  customer = this.auth.customer;
  loading = signal(true);
  enrollments = signal<EnrollmentDto[]>([]);
  copied = signal<string | null>(null);

  ngOnInit() {
    this.load();
    // Refresh profile in the background so any admin-side changes flow in.
    this.auth.refreshMe().subscribe({ error: () => { /* silently ignore */ } });
  }

  load() {
    this.loading.set(true);
    this.enrollmentsService.mine().subscribe({
      next: (list) => { this.enrollments.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'pending':  return 'Pending review';
      default:         return status;
    }
  }

  reapply(e: EnrollmentDto) {
    this.enrollmentsService.request(e.courseSlug, e.message ?? undefined).subscribe({
      next: () => this.load(),
    });
  }

  copy(code: string | null) {
    if (!code || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(code).then(() => {
      this.copied.set(code);
      setTimeout(() => this.copied.set(null), 2000);
    });
  }

  signOut() {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
