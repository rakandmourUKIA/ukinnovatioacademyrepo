import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Executive Summary',
  'intro.titleLine1': 'About',
  'intro.titleLine2': 'UK Innovation Academy.',
  'intro.lead': 'UK Innovation Academy (UKIA) is a United Kingdom–based international organisation at the forefront of executive education, professional development, strategic advisory, and innovation-led transformation.',
  'story.eyebrow': 'Who we are',
  'story.titleLine1': 'Excellence',
  'story.titleLine2': 'without borders.',
  'story.para1': 'Founded as the international expansion of PCT Group — established in Jordan in 2011 — UKIA brings together decades of cross-sector expertise with UK standards of excellence to deliver programmes and solutions that are globally relevant and locally impactful.',
  'story.para2': 'The Academy partners with governments, universities, multinational corporations, and professional communities across the United Kingdom, the Middle East, and international markets to deliver high-impact outcomes that strengthen capability, advance institutional performance, and accelerate sustainable growth.',
  'story.para3': 'UKIA is an official member of the Cisco Networking Academy programme, enabling access to internationally recognised digital learning pathways and jointly awarded certifications in AI, cybersecurity, data science, and digital transformation.',
  'story.para4': 'UKIA partners with English Path (EP), headquartered in London, United Kingdom, an international provider of English language learning operating across global markets. EP delivers high-quality programmes tailored to academic, professional, and industry-specific needs, alongside pathway programmes and corporate education services.',
  'cisco.eyebrow': 'Official Cisco Networking Academy Partner',
  'cisco.body': 'Participants in UKIA programmes receive a jointly recognised certificate from both Cisco Networking Academy and UK Innovation Academy — providing credentials with global professional standing.',
  'mission.body': 'To empower individuals and organisations through world-class training, strategic advisory, and innovation-driven solutions that deliver sustainable and measurable impact.',
  'vision.body': 'To be a globally recognised, UK-based leader in learning, advisory, and transformation — shaping the future of organisations and economies through excellence.',
  'values.list': 'Excellence, Integrity, Innovation, Partnership, Impact',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Invest in',
  'cta.titleLine2': 'transformational excellence.',
  'cta.body': 'We welcome conversations with institutional leaders, senior executives, and decision-makers ready to discuss bespoke partnerships and strategic advisory.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'Explore programmes',
  'cta.secondaryHref': '/courses',
};

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomSectionsComponent, SafeHtmlPipe],
  template: `
    <section class="page-intro">
      <div class="wrap intro-copy">
        <span class="eyebrow">{{ c('intro.eyebrow') }}</span>
        <h1>
          <span class="rich-inline" [innerHTML]="c('intro.titleLine1') | safeHtml"></span>
          <span class="rich-inline" [innerHTML]="c('intro.titleLine2') | safeHtml"></span>
        </h1>
        <div class="rich-block" [innerHTML]="c('intro.lead') | safeHtml"></div>
      </div>
    </section>

    <section id="about">
      <div class="wrap about-story">
        <span class="eyebrow">{{ c('story.eyebrow') }}</span>
        <h2 style="margin-top:18px">
          <span class="rich-inline" [innerHTML]="c('story.titleLine1') | safeHtml"></span>
          <span class="rich-inline" [innerHTML]="c('story.titleLine2') | safeHtml"></span>
        </h2>
        <div class="rich-block" [innerHTML]="c('story.para1') | safeHtml"></div>
        <div class="rich-block" style="margin-top:16px" [innerHTML]="c('story.para2') | safeHtml"></div>
        <div class="rich-block" style="margin-top:16px" [innerHTML]="c('story.para3') | safeHtml"></div>
        <div class="rich-block" style="margin-top:16px" [innerHTML]="c('story.para4') | safeHtml"></div>
      </div>

      <div class="wrap about-cisco">
        <div class="cisco-callout">
          <span class="eyebrow" style="color:var(--gold)">{{ c('cisco.eyebrow') }}</span>
          <div class="rich-block" [innerHTML]="c('cisco.body') | safeHtml"></div>
        </div>
      </div>

      <div class="wrap about-mv">
        <div class="mv-block">
          <span class="eyebrow">Mission</span>
          <div class="rich-block" [innerHTML]="c('mission.body') | safeHtml"></div>
        </div>
        <div class="mv-block">
          <span class="eyebrow">Vision</span>
          <div class="rich-block" [innerHTML]="c('vision.body') | safeHtml"></div>
        </div>
        <div class="mv-block">
          <span class="eyebrow">Core values</span>
          <ul class="values">
            <li *ngFor="let v of values()">{{ v }}</li>
          </ul>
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
    .page-intro {
      padding: clamp(48px, 7vw, 104px) 0 clamp(20px, 2.5vw, 32px);
      border-bottom: 1px solid var(--line-2);
    }
    .intro-copy { width: 100%; }
    .page-intro h1 { font-size: clamp(44px, 6vw, 88px); line-height: 1.02; letter-spacing: -0.035em; margin: 18px 0 20px; font-weight: 400; max-width: 22ch; }
    .page-intro h1 em { font-style: italic; font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 72ch; font-size: 18px; margin: 0; line-height: 1.55; }
    .page-intro .rich-block { color: var(--ink-2); max-width: 72ch; font-size: 18px; margin: 0; line-height: 1.55; }
    .page-intro .rich-block p { margin: 0 0 12px; }

    .about-story { max-width: 80ch; }
    .about-story h2 { font-size: clamp(32px, 3.8vw, 48px); line-height: 1.04; letter-spacing: -0.025em; font-weight: 500; }
    .about-story h2 em { font-style: italic; font-weight: 400; }
    .about-story .rich-block { color: var(--ink-2); font-size: 16px; line-height: 1.65; }
    .about-story .rich-block p { margin: 0 0 16px; }

    .about-cisco { margin-top: clamp(36px, 4.5vw, 64px); }

    .about-mv {
      margin-top: clamp(40px, 5vw, 72px);
      display: grid; grid-template-columns: repeat(3, 1fr);
      gap: clamp(28px, 3vw, 48px);
      align-items: start;
    }
    @media (max-width: 800px) { .about-mv { grid-template-columns: 1fr; } }

    .cisco-callout {
      background: var(--ink);
      color: #fff;
      border-radius: 16px;
      padding: 26px 28px;
      position: relative;
      overflow: hidden;
    }
    .cisco-callout::before {
      content: "";
      position: absolute; top: -50%; right: -10%;
      width: 55%; aspect-ratio: 1;
      background: radial-gradient(circle, color-mix(in oklab, var(--gold) 28%, transparent), transparent 65%);
      pointer-events: none;
    }
    .cisco-callout p { color: oklch(0.84 0.02 260); font-size: 14.5px; margin: 12px 0 0; line-height: 1.6; position: relative; }

    .mv { display: flex; flex-direction: column; gap: 26px; }
    .mv-block { border-left: 2px solid var(--gold); padding-left: 22px; }
    .mv-block p { color: var(--ink-2); font-size: 15.5px; margin: 10px 0 0; line-height: 1.65; }
    .values { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 10px; }
    .values li {
      display: flex; align-items: center; gap: 12px;
      font-family: var(--f-display); font-size: 17px; font-weight: 500;
      letter-spacing: -0.01em; color: var(--ink);
    }
    .values li::before { content: "▸"; color: var(--gold-deep); font-size: 14px; }

    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class AboutComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});

  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }
  values = computed(() => this.c('values.list').split(',').map((v) => v.trim()).filter(Boolean));

  ngOnInit() { this.pages.get('about').subscribe((c) => this.content.set(c)); }
}
