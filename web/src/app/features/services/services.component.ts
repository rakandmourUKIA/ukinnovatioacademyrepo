import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

interface Pillar { no: string; title: string; points: string[]; }

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Core Service Pillars',
  'intro.titleLine1': 'What we',
  'intro.titleLine2': 'deliver.',
  'intro.lead': 'Integrated service pillars spanning executive education, advisory, transformation, and international engagement — designed around measurable institutional outcomes for teams and organisations.',
  'p1.title': 'Executive Education & Professional Development',
  'p1.points': 'Senior leadership and executive development programmes\nTechnical and management capacity-building\nCisco Networking Academy certified pathways\nBespoke corporate training solutions\nWorkshops, seminars, and immersive learning labs',
  'p2.title': 'Consultancy & Strategic Advisory',
  'p2.points': 'Corporate and public sector strategic advisory\nOrganisational strategy design and execution\nTransformation and performance improvement\nGovernance, compliance, and risk frameworks\nInstitutional development and accreditation support',
  'p3.title': 'Innovation & Digital Transformation',
  'p3.points': 'Enterprise innovation strategy and design\nEnd-to-end digital transformation programmes\nBusiness process optimisation\nTechnology advisory and implementation support\nChange leadership and adoption frameworks',
  'p4.title': 'Partnerships & International Engagement',
  'p4.points': 'Strategic institutional and corporate partnerships\nInternational collaboration and exchange programmes\nHigh-level conferences, forums, and summits\nInvestment facilitation and introductions\nTrade missions and governmental delegations',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Build capability for',
  'cta.titleLine2': 'your team.',
  'cta.body': 'Talk to our team about bespoke programmes, advisory mandates, and institutional engagement across all service areas.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'Why partner with UKIA',
  'cta.secondaryHref': '/partner',
};

@Component({
  selector: 'app-services',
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

    <section id="pillars" style="padding-top:0">
      <div class="wrap">
        <div class="pillars">
          <div *ngFor="let p of pillars()" class="pillar">
            <span class="pillar-no">{{ p.no }}</span>
            <h3 class="rich-inline" [innerHTML]="p.title | safeHtml"></h3>
            <ul>
              <li *ngFor="let pt of p.points">{{ pt }}</li>
            </ul>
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
    .pillars { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 800px) { .pillars { grid-template-columns: 1fr; } }
    .pillar { background: var(--bg); border: 1px solid var(--line); border-radius: var(--radius); padding: 32px 30px; }
    .pillar-no { font-family: var(--f-display); font-size: 30px; font-weight: 600; color: var(--gold-deep); letter-spacing: -0.03em; line-height: 1; }
    .pillar h3 { font-size: 21px; font-weight: 500; letter-spacing: -0.015em; margin: 14px 0 16px; }
    .pillar ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 9px; }
    .pillar li { color: var(--ink-3); font-size: 14px; line-height: 1.5; padding-left: 18px; position: relative; }
    .pillar li::before { content: "—"; position: absolute; left: 0; color: var(--gold-deep); }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class ServicesComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});

  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }

  pillars = computed<Pillar[]>(() => {
    const split = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
    return [1, 2, 3, 4].map((i) => ({
      no: String(i).padStart(2, '0'),
      title: this.c(`p${i}.title`),
      points: split(this.c(`p${i}.points`)),
    }));
  });

  ngOnInit() { this.pages.get('services').subscribe((c) => this.content.set(c)); }
}
