import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

interface Region { name: string; tag: string; body: string; }

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Global Presence',
  'intro.titleLine1': 'Where we',
  'intro.titleLine2': 'operate.',
  'intro.lead': 'UKIA operates across the United Kingdom, the Middle East, and international markets through strategic partnerships, institutional collaborations, and expert delivery networks.',
  'intro.sub': "Headquartered in Oxford — one of the world's foremost centres of academic and intellectual excellence — UKIA bridges global standards with on-the-ground delivery capabilities across regions.",
  'g1.name': 'United Kingdom', 'g1.tag': 'Oxford Headquarters', 'g1.body': 'Centre of global academic and professional excellence.',
  'g2.name': 'Middle East', 'g2.tag': 'Regional Operations', 'g2.body': 'Strategic presence across key Gulf and Levant markets.',
  'g3.name': 'International', 'g3.tag': 'Global Partner Network', 'g3.body': 'Institutional collaborations spanning multiple continents.',
  'g4.name': 'Cisco Global', 'g4.tag': 'Networking Academy', 'g4.body': 'Globally recognised certifications delivered worldwide.',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Operate',
  'cta.titleLine2': 'without borders.',
  'cta.body': 'Talk to our team about delivery in your region, institutional partnerships, and Cisco-recognised pathways.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'Why partner with UKIA',
  'cta.secondaryHref': '/partner',
};

@Component({
  selector: 'app-presence',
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
        <div class="sub rich-block" [innerHTML]="c('intro.sub') | safeHtml"></div>
      </div>
    </section>

    <section id="presence" style="padding-top:0">
      <div class="wrap">
        <div class="regions">
          <div *ngFor="let g of regions()" class="region">
            <h3>{{ g.name }}</h3>
            <span class="region-tag">{{ g.tag }}</span>
            <div class="rich-block" [innerHTML]="g.body | safeHtml"></div>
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
    .page-intro p { color: var(--ink-2); max-width: 70ch; font-size: 17px; margin: 0; line-height: 1.6; }
    .page-intro .sub { margin-top: 14px; font-size: 15px; color: var(--ink-3); }
    .regions { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    @media (max-width: 760px) { .regions { grid-template-columns: 1fr; } }
    .region { background: var(--ink); color: #fff; border-radius: 16px; padding: 32px 30px; position: relative; overflow: hidden; }
    .region::before {
      content: ""; position: absolute; top: -40%; right: -10%;
      width: 50%; aspect-ratio: 1;
      background: radial-gradient(circle, color-mix(in oklab, var(--gold) 22%, transparent), transparent 65%);
      pointer-events: none;
    }
    .region h3 { font-family: var(--f-display); font-size: 22px; font-weight: 500; letter-spacing: -0.02em; margin: 0; position: relative; }
    .region-tag { display: block; font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gold); margin: 10px 0 12px; position: relative; }
    .region p { color: oklch(0.8 0.02 260); font-size: 14px; line-height: 1.55; margin: 0; position: relative; }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class PresenceComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }

  regions = computed<Region[]>(() =>
    [1, 2, 3, 4].map((i) => ({
      name: this.c(`g${i}.name`),
      tag: this.c(`g${i}.tag`),
      body: this.c(`g${i}.body`),
    })),
  );

  ngOnInit() { this.pages.get('presence').subscribe((c) => this.content.set(c)); }
}
