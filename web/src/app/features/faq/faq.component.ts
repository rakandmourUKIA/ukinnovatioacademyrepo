import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FAQS } from '../home/data';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'FAQ',
  'intro.titleLine1': 'Common questions,',
  'intro.titleLine2': 'straight answers.',
  'intro.lead': "Can't see your question? Our team replies to enquiries within one working day — reach us any time at Info@ukinnovationacademy.co.uk.",
  'cta.eyebrow': 'Still have questions?',
  'cta.titleLine1': 'Talk to',
  'cta.titleLine2': 'our team.',
  'cta.body': 'We welcome conversations with institutional leaders, senior executives, and decision-makers across all service areas.',
  'cta.primaryLabel': 'Contact us',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'Explore programmes',
  'cta.secondaryHref': '/courses',
};

@Component({
  selector: 'app-faq',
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

    <section id="faq" style="padding-top:0">
      <div class="wrap">
        <div class="faq-list">
          <details *ngFor="let f of faqs; let i = index" class="faq-item" [attr.open]="i === 0 ? '' : null">
            <summary class="faq-q">{{ f.q }}</summary>
            <div class="faq-a">{{ f.a }}</div>
          </details>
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
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 18ch; }
    .page-intro h1 em { font-style: italic; font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 60ch; font-size: 17px; margin: 0; }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class FaqComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }

  faqs = FAQS;
  ngOnInit() { this.pages.get('faq').subscribe((c) => this.content.set(c)); }
}
