import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService, CourseCard } from '../../core/services/catalog.service';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const HOME_DEFAULTS: Record<string, string> = {
  'hero.eyebrow': 'Established 2011 · Oxford, United Kingdom',
  'hero.titleLine1': 'Excellence',
  'hero.titleLine2': 'Without Borders',
  'hero.lead': 'UK Innovation Academy delivers executive education, strategic advisory and innovation-led transformation for governments, universities and global enterprises.',
  'hero.primaryCtaLabel': 'Explore programmes',
  'hero.primaryCtaHref': '/courses',
  'hero.secondaryCtaLabel': 'Why partner with UKIA',
  'hero.secondaryCtaHref': '/partner',
  'hero.trustLine': 'Cisco Networking Academy · 5 core service pillars · Global delivery network',

  'panel.name': 'UK Innovation Academy',
  'panel.tagline': 'Learn · Innovate · Lead',
  'panel.badge': 'Official Cisco Networking Academy Partner',
  'panel.badge2': 'Member of The Continuing Professional Development (CPD) Certification Service (UK)',
  'panel.row1Key': '',
  'panel.row1Value': '',
  'panel.row2Key': 'Credentials',
  'panel.row2Value': 'Jointly awarded: Cisco & CPD',
  'panel.row3Key': 'Reach',
  'panel.row3Value': 'UK · Middle East · International',

  'stat1.num': '2011',
  'stat1.lbl': 'Established',
  'stat2.num': '5',
  'stat2.lbl': 'Core service pillars',
  'stat3.num': 'Oxford',
  'stat3.lbl': 'United Kingdom HQ',
  'stat4.num': 'Cisco',
  'stat4.lbl': 'Networking Academy Partner',

  'courses.eyebrow': 'AI & Data Training Portfolio',
  'courses.titleLine1': 'Future-focused',
  'courses.titleLine2': 'programmes.',
  'courses.subhead': 'Practical, applied capabilities in artificial intelligence, analytics and data-driven decision-making — delivered in partnership with Cisco Networking Academy.',
  'courses.viewAllLabel': 'View the full programme catalogue →',
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomSectionsComponent, SafeHtmlPipe],
  templateUrl: './home.component.html',
  styles: [`
    .hx {
      position: relative;
      overflow: hidden;
      padding: clamp(56px, 8vw, 120px) 0 clamp(48px, 6vw, 88px);
    }
    .hx-bg { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
    .hx-glow { position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.55; }
    .hx-glow-a {
      width: 520px; height: 520px; top: -180px; right: -120px;
      background: radial-gradient(circle, color-mix(in oklab, var(--primary) 45%, transparent), transparent 70%);
    }
    .hx-glow-b {
      width: 460px; height: 460px; bottom: -200px; left: -140px;
      background: radial-gradient(circle, color-mix(in oklab, var(--gold) 38%, transparent), transparent 70%);
    }
    .hx-grid {
      position: absolute; inset: 0;
      background-image:
        linear-gradient(color-mix(in oklab, var(--ink) 6%, transparent) 1px, transparent 1px),
        linear-gradient(90deg, color-mix(in oklab, var(--ink) 6%, transparent) 1px, transparent 1px);
      background-size: 56px 56px;
      mask-image: radial-gradient(ellipse at 50% 0%, #000 30%, transparent 75%);
      -webkit-mask-image: radial-gradient(ellipse at 50% 0%, #000 30%, transparent 75%);
    }

    .hx-grid-wrap {
      position: relative; z-index: 1;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: clamp(36px, 5vw, 72px);
      align-items: center;
    }
    @media (max-width: 940px) { .hx-grid-wrap { grid-template-columns: 1fr; } }

    .hx-eyebrow {
      display: inline-flex; align-items: center; gap: 10px;
      font-family: var(--f-mono); font-size: 12px;
      letter-spacing: 0.16em; text-transform: uppercase;
      color: var(--ink-3);
    }
    .hx-eyebrow .dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: var(--gold);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--gold) 22%, transparent);
    }
    .hx-title {
      font-family: var(--f-display);
      font-size: clamp(48px, 7vw, 104px);
      line-height: 0.98;
      letter-spacing: -0.04em;
      font-weight: 600;
      margin: 22px 0 0;
      color: var(--ink);
    }
    .hx-accent {
      display: block;
      font-style: italic;
      font-weight: 400;
      color: var(--gold-deep);
    }
    .hx-lead {
      color: var(--ink-2);
      font-size: clamp(16px, 1.4vw, 19px);
      line-height: 1.6;
      max-width: 54ch;
      margin: 26px 0 32px;
    }
    .hx-lead strong { color: var(--ink); font-weight: 600; }
    .hx-actions { display: flex; flex-wrap: wrap; gap: 12px; }
    .hx-trust {
      display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
      margin-top: 26px;
      font-family: var(--f-mono);
      font-size: 11.5px; letter-spacing: 0.06em;
      color: var(--ink-3);
    }
    .hx-trust .sep { color: var(--line); }

    .hx-panel {
      position: relative;
      background:
        radial-gradient(circle at 100% 0%, color-mix(in oklab, var(--gold) 22%, transparent), transparent 55%),
        linear-gradient(165deg, color-mix(in oklab, var(--ink) 92%, #000), var(--ink));
      color: #fff;
      border-radius: 22px;
      padding: 32px 30px;
      box-shadow: 0 40px 80px -40px color-mix(in oklab, var(--ink) 70%, transparent);
      overflow: hidden;
    }
    .hx-panel::before {
      content: ""; position: absolute; inset: 0;
      background-image: radial-gradient(color-mix(in oklab, #fff 8%, transparent) 1px, transparent 1px);
      background-size: 22px 22px;
      opacity: 0.5;
    }
    .hx-panel > * { position: relative; }
    .hx-panel-top { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
    .hx-crest {
      width: 52px; height: 52px; border-radius: 12px;
      background: color-mix(in oklab, #fff 8%, transparent);
      padding: 6px; object-fit: contain;
    }
    .hx-panel-name { font-family: var(--f-display); font-weight: 700; font-size: 19px; letter-spacing: -0.01em; }
    .hx-panel-tag {
      font-family: var(--f-mono); font-size: 13px; font-weight: 600;
      letter-spacing: 0.18em; text-transform: uppercase;
      color: var(--gold); margin-top: 6px;
    }
    .hx-badge {
      display: inline-flex; align-items: center; gap: 9px;
      background: color-mix(in oklab, var(--gold) 18%, transparent);
      border: 1px solid color-mix(in oklab, var(--gold) 45%, transparent);
      color: var(--gold);
      font-size: 12px; font-weight: 500; line-height: 1.35;
      padding: 9px 14px; border-radius: 999px;
      margin-bottom: 10px;
    }
    /* Last badge in the stack gets the full spacing before the rows below */
    .hx-badge:last-of-type { margin-bottom: 22px; }
    .hx-badge-dot {
      width: 7px; height: 7px; border-radius: 50%; background: var(--gold);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--gold) 25%, transparent);
      flex-shrink: 0;
    }
    .hx-rows { display: grid; gap: 1px; background: color-mix(in oklab, #fff 10%, transparent); border-radius: 12px; overflow: hidden; }
    .hx-row {
      display: flex; justify-content: space-between; align-items: center; gap: 16px;
      background: color-mix(in oklab, var(--ink) 88%, #000);
      padding: 15px 18px;
    }
    .hx-row-k {
      font-family: var(--f-mono); font-size: 10px;
      letter-spacing: 0.14em; text-transform: uppercase;
      color: color-mix(in oklab, #fff 55%, transparent);
    }
    .hx-row-v { font-size: 13px; font-weight: 500; text-align: right; color: oklch(0.92 0.01 260); }

    .hx-stats {
      position: relative; z-index: 1;
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 0;
      margin-top: clamp(44px, 6vw, 72px);
      border-top: 1px solid var(--line);
    }
    .hx-stats > div { padding: 26px 24px 0; border-right: 1px solid var(--line-2); }
    .hx-stats > div:first-child { padding-left: 0; }
    .hx-stats > div:last-child { border-right: 0; }
    .hx-stats .num {
      font-family: var(--f-display);
      font-size: clamp(28px, 3.4vw, 44px);
      font-weight: 600; letter-spacing: -0.03em; line-height: 1;
      color: var(--gold-deep);
    }
    .hx-stats .lbl { font-size: 12.5px; color: var(--gold-deep); margin-top: 10px; }
    @media (max-width: 720px) {
      .hx-stats { grid-template-columns: repeat(2, 1fr); gap: 24px 0; }
      .hx-stats > div:nth-child(2) { border-right: 0; }
      .hx-stats > div:nth-child(3) { padding-left: 0; }
    }
  `],
})
export class HomeComponent implements OnInit {
  private catalog = inject(CatalogService);
  private pages = inject(PageContentService);

  courses = signal<CourseCard[]>([]);
  loading = signal(true);

  cardStyle = signal<'classic' | 'minimal' | 'editorial'>('classic');

  private content = signal<Record<string, string>>({});

  /** Look up an admin-edited value, falling back to the hard-coded default. */
  c(key: string): string {
    return this.content()[key] ?? HOME_DEFAULTS[key] ?? '';
  }

  ngOnInit() {
    this.pages.get('home').subscribe((c) => this.content.set(c));

    this.catalog.courses().subscribe({
      next: (list) => {
        const featured = list.filter((c) => c.isFeatured);
        const pick = (featured.length ? featured : list).slice(0, 6);
        this.courses.set(pick);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
