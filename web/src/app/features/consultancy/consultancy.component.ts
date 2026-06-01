import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

interface Service { badge: string; title: string; body: string; }

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Consultancy Services',
  'intro.titleLine1': 'Driving',
  'intro.titleLine2': 'organisational excellence.',
  'intro.lead': 'Strategic and operational advisory that strengthens governance, institutional performance, and sustainable growth — aligned with international benchmarks and accreditation standards.',
  'svc1.badge': 'M', 'svc1.title': 'Management Consultancy', 'svc1.body': 'Strategic and operational advisory designed to improve governance, organisational effectiveness, efficiency, and sustainable institutional performance.',
  'svc2.badge': 'E', 'svc2.title': 'Excellence Consultancy', 'svc2.body': 'Supporting organisations in designing and implementing recognised excellence frameworks, institutional development strategies, and continuous performance improvement.',
  'svc3.badge': 'Q', 'svc3.title': 'Quality Assurance & Assessment', 'svc3.body': 'Structured QA reviews, independent performance evaluations, and assessment frameworks aligned with international benchmarks, standards, and accreditation requirements.',
  'svc4.badge': 'O', 'svc4.title': 'Organisational Excellence Assessment', 'svc4.body': 'Comprehensive assessments that evaluate organisational maturity, operational effectiveness, leadership capability, strategic alignment, and institutional performance outcomes.',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Raise your',
  'cta.titleLine2': 'institutional performance.',
  'cta.body': 'Talk to our advisory team about excellence frameworks, quality assurance, and organisational assessment.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'What we deliver',
  'cta.secondaryHref': '/services',
};

@Component({
  selector: 'app-consultancy',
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

    <section id="consultancy" style="padding-top:0">
      <div class="wrap">
        <div class="svc-grid">
          <div *ngFor="let s of services()" class="svc">
            <span class="svc-badge">{{ s.badge }}</span>
            <div>
              <h3 class="rich-inline" [innerHTML]="s.title | safeHtml"></h3>
              <div class="rich-block" [innerHTML]="s.body | safeHtml"></div>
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
    .page-intro p { color: var(--ink-2); max-width: 66ch; font-size: 17px; margin: 0; line-height: 1.6; }
    .svc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 800px) { .svc-grid { grid-template-columns: 1fr; } }
    .svc { background: var(--bg); border: 1px solid var(--line); border-radius: var(--radius); padding: 30px 28px; display: flex; gap: 20px; }
    .svc-badge {
      flex-shrink: 0; width: 46px; height: 46px;
      display: grid; place-items: center;
      background: var(--ink); color: var(--gold);
      border-radius: 12px;
      font-family: var(--f-display); font-weight: 600; font-size: 20px;
    }
    .svc h3 { font-size: 19px; font-weight: 500; letter-spacing: -0.015em; margin: 4px 0 8px; }
    .svc p { color: var(--ink-3); font-size: 14.5px; line-height: 1.6; margin: 0; }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class ConsultancyComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }

  services = computed<Service[]>(() =>
    [1, 2, 3, 4].map((i) => ({
      badge: this.c(`svc${i}.badge`),
      title: this.c(`svc${i}.title`),
      body: this.c(`svc${i}.body`),
    })),
  );

  ngOnInit() { this.pages.get('consultancy').subscribe((c) => this.content.set(c)); }
}
