import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

interface Reason { no: string; title: string; body: string; }

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Strategic Partnership Rationale',
  'intro.titleLine1': 'Why partner with',
  'intro.titleLine2': 'UKIA.',
  'intro.lead': "A long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth.",
  'r1.title': 'UK Excellence, Global Reach', 'r1.body': 'Headquartered in Oxford with active delivery capability across the United Kingdom, the Middle East, and international partner markets.',
  'r2.title': 'Outcome-Driven Engagement', 'r2.body': 'Every programme, advisory mandate, and consultancy engagement is designed around measurable institutional outcomes — not outputs.',
  'r3.title': 'Established Partnerships', 'r3.body': 'Access to a trusted network of academic institutions, corporate partners, and governmental bodies built over more than a decade of practice.',
  'r4.title': 'Cisco-Recognised Certifications', 'r4.body': 'Jointly awarded credentials from Cisco Networking Academy and UKIA provide professionals with globally portable, industry-recognised qualifications.',
  'r5.title': 'Future-Ready Methodology', 'r5.body': 'A forward-looking, innovation-led approach integrating AI, digital transformation, and emerging best practice into every client engagement.',
  'r6.title': 'Long-Term Strategic Partnership', 'r6.body': "UKIA positions itself as a long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth.",
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Build a',
  'cta.titleLine2': 'strategic partnership.',
  'cta.body': 'We welcome conversations with institutional leaders, senior executives, and decision-makers ready to invest in transformational excellence.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'About UKIA',
  'cta.secondaryHref': '/about',
};

@Component({
  selector: 'app-partner',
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

    <section id="why" style="padding-top:0">
      <div class="wrap">
        <div class="reasons">
          <div *ngFor="let r of reasons()" class="reason">
            <span class="reason-no">{{ r.no }}</span>
            <div>
              <h3 class="rich-inline" [innerHTML]="r.title | safeHtml"></h3>
              <div class="rich-block" [innerHTML]="r.body | safeHtml"></div>
            </div>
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
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 18ch; }
    .page-intro h1 em { font-style: italic; font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 60ch; font-size: 17px; margin: 0; }
    .reasons { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--line-2); border: 1px solid var(--line-2); border-radius: var(--radius); overflow: hidden; }
    @media (max-width: 800px) { .reasons { grid-template-columns: 1fr; } }
    .reason { background: var(--bg); padding: 30px 28px; display: flex; gap: 20px; }
    .reason-no { font-family: var(--f-display); font-size: 34px; font-weight: 600; color: var(--gold-deep); line-height: 1; letter-spacing: -0.03em; }
    .reason h3 { font-size: 19px; font-weight: 500; letter-spacing: -0.01em; margin: 0 0 8px; }
    .reason p { color: var(--ink-3); font-size: 14.5px; line-height: 1.6; margin: 0; }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class PartnerComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }

  reasons = computed<Reason[]>(() =>
    [1, 2, 3, 4, 5, 6].map((i) => ({
      no: String(i).padStart(2, '0'),
      title: this.c(`r${i}.title`),
      body: this.c(`r${i}.body`),
    })),
  );

  ngOnInit() { this.pages.get('partner').subscribe((c) => this.content.set(c)); }
}
