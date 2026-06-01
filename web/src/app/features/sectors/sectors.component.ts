import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Industries & Client Sectors',
  'intro.titleLine1': 'Organisations we',
  'intro.titleLine2': 'serve.',
  'intro.lead': 'UKIA delivers impact across five distinct client sectors — spanning governments and public institutions to emerging leaders in the private sector.',
  's1': 'Government & Public Sector Ministries',
  's2': 'Universities, Colleges & Academic Institutions',
  's3': 'Multinational Corporations & Global Enterprises',
  's4': 'SMEs, High-Growth Startups & Innovation Ventures',
  's5': 'Senior Professionals, Executives & Emerging Leaders',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Built for',
  'cta.titleLine2': 'your sector.',
  'cta.body': 'Talk to our team about programmes and advisory tailored to your institution, enterprise, or leadership team.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'What we deliver',
  'cta.secondaryHref': '/services',
};

@Component({
  selector: 'app-sectors',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomSectionsComponent, SafeHtmlPipe],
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

    <section id="sectors" style="padding-top:0">
      <div class="wrap">
        <div class="sectors">
          <div *ngFor="let s of sectors(); let i = index" class="sector">
            <span class="sector-no">{{ pad(i + 1) }}</span>
            <span class="sector-name">{{ s }}</span>
          </div>
        </div>
      </div>
    </section>

    <section id="signup" style="padding-top:0">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">{{ c('cta.eyebrow') }}</span>
            <h2 style="margin-top:18px">
              <span class="rich-inline" [innerHTML]="c('cta.titleLine1') | safeHtml"></span>
              <span class="rich-inline" [innerHTML]="c('cta.titleLine2') | safeHtml"></span>
            </h2>
            <div class="rich-block" [innerHTML]="c('cta.body') | safeHtml"></div>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" [routerLink]="c('cta.primaryHref')">{{ c('cta.primaryLabel') }}</a>
            <a class="btn btn-ghost btn-lg" [routerLink]="c('cta.secondaryHref')" style="border-color:rgba(255,255,255,0.25);color:#fff">{{ c('cta.secondaryLabel') }}</a>
          </div>
        </div>
      </div>
    </section>

    <app-custom-sections [data]="c('_sections')" />
  `,
  styles: [`
    .page-intro { padding: clamp(48px, 7vw, 104px) 0 clamp(28px, 4vw, 48px); }
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 16ch; }
    .page-intro h1 em { font-style: italic; font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 66ch; font-size: 17px; margin: 0; line-height: 1.6; }
    .sectors { display: grid; gap: 0; border-top: 1px solid var(--line); }
    .sector { display: flex; align-items: center; gap: 24px; padding: 26px 6px; border-bottom: 1px solid var(--line); transition: padding-left 0.18s ease; }
    .sector:hover { padding-left: 14px; }
    .sector-no { font-family: var(--f-mono); font-size: 13px; color: var(--gold-deep); letter-spacing: 0.08em; flex-shrink: 0; }
    .sector-name { font-family: var(--f-display); font-size: clamp(20px, 2.4vw, 30px); font-weight: 500; letter-spacing: -0.02em; }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class SectorsComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }
  sectors = computed(() => [1, 2, 3, 4, 5].map((i) => this.c(`s${i}`)).filter(Boolean));
  pad(n: number): string { return String(n).padStart(2, '0'); }
  ngOnInit() { this.pages.get('sectors').subscribe((c) => this.content.set(c)); }
}
