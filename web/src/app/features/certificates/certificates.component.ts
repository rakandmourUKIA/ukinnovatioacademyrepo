import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Cisco Networking Academy Partner',
  'intro.titleLine1': 'Jointly recognised',
  'intro.titleLine2': 'certifications.',
  'intro.lead': 'UKIA is an official member of the Cisco Networking Academy programme. Participants receive a jointly recognised certificate from both Cisco Networking Academy and UK Innovation Academy credentials with global professional standing.',
  'show.eyebrow': 'Why these credentials matter',
  'show.titleLine1': 'Globally',
  'show.titleLine2': 'portable qualifications.',
  'show.body': 'Through our Cisco Networking Academy membership, learners gain access to internationally recognised digital learning pathways and jointly awarded certifications in AI, cybersecurity, data science, and digital transformation.',
  'show.feature1': 'Jointly awarded by Cisco Networking Academy and UKIA',
  'show.feature2': 'Internationally recognised digital learning pathways',
  'show.feature3': 'Industry-recognised, globally portable qualifications',
  'show.feature4': 'Pathways in AI, cybersecurity, data science & transformation',
  'show.ctaLabel': 'Explore certified programmes',
  'show.ctaHref': '/courses',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Build globally recognised',
  'cta.titleLine2': 'capability.',
  'cta.body': 'Speak with our team about Cisco-certified pathways and bespoke programme design for your organisation.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'View programmes',
  'cta.secondaryHref': '/courses',
};

@Component({
  selector: 'app-certificates',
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

    <section id="certificates">
      <div class="wrap">
        <div class="cert-showcase">
          <div>
            <span class="eyebrow">{{ c('show.eyebrow') }}</span>
            <h2>
              <span class="rich-inline" [innerHTML]="c('show.titleLine1') | safeHtml"></span>
              <span class="rich-inline" [innerHTML]="c('show.titleLine2') | safeHtml"></span>
            </h2>
            <div class="rich-block" [innerHTML]="c('show.body') | safeHtml"></div>
            <div class="cert-features">
              <div class="cert-feature">{{ c('show.feature1') }}</div>
              <div class="cert-feature">{{ c('show.feature2') }}</div>
              <div class="cert-feature">{{ c('show.feature3') }}</div>
              <div class="cert-feature">{{ c('show.feature4') }}</div>
            </div>
            <a class="btn btn-gold btn-lg" [routerLink]="c('show.ctaHref')">{{ c('show.ctaLabel') }}</a>
          </div>
          <div class="cert-stack">
            <div class="cert-mock cert-mock-back-1"></div>
            <div class="cert-mock cert-mock-back-2"></div>
            <div class="cert-mock cert-mock-front">
              <div class="cert-mock-head">
                <span>UK Innovation Academy</span>
                <span>Cisco Networking Academy</span>
              </div>
              <img class="cert-mock-crest" src="assets/uk-innovation-academy-logo.png" alt="" />
              <div class="cert-mock-body">
                <div class="for">This jointly certifies the completion of</div>
                <div class="who">Introduction to Generative AI</div>
                <div class="for">awarded by</div>
                <div class="course">Cisco Networking Academy &amp; UK Innovation Academy</div>
              </div>
              <div class="cert-mock-foot">
                <div class="left">
                  <div class="signature">UKIA</div>
                  <div>UK Innovation Academy</div>
                </div>
                <div class="cert-seal">JOINT<br/>AWARD</div>
                <div class="right">
                  <div class="signature">Cisco</div>
                  <div>Networking Academy</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="signup">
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
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class CertificatesComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }
  ngOnInit() { this.pages.get('certificates').subscribe((c) => this.content.set(c)); }
}
