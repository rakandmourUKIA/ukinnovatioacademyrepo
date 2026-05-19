import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Region { name: string; tag: string; body: string; }

@Component({
  selector: 'app-presence',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Global Presence</span>
        <h1>Where we <em>operate</em>.</h1>
        <p>UKIA operates across the United Kingdom, the Middle East, and international markets through strategic partnerships, institutional collaborations, and expert delivery networks.</p>
        <p class="sub">Headquartered in Oxford — one of the world's foremost centres of academic and intellectual excellence — UKIA bridges global standards with on-the-ground delivery capabilities across regions.</p>
      </div>
    </section>

    <section id="presence" style="padding-top:0">
      <div class="wrap">
        <div class="regions">
          <div *ngFor="let g of regions" class="region">
            <h3>{{ g.name }}</h3>
            <span class="region-tag">{{ g.tag }}</span>
            <p>{{ g.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <section id="signup" style="padding-top:0">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">Engage with UKIA</span>
            <h2 style="margin-top:18px">Operate <em>without borders</em>.</h2>
            <p>Talk to our team about delivery in your region, institutional partnerships, and Cisco-recognised pathways.</p>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" routerLink="/contact">Contact our team</a>
            <a class="btn btn-ghost btn-lg" routerLink="/partner" style="border-color:rgba(255,255,255,0.25);color:#fff">Why partner with UKIA</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-intro { padding: clamp(48px, 7vw, 104px) 0 clamp(28px, 4vw, 48px); }
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 16ch; }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 70ch; font-size: 17px; margin: 0; line-height: 1.6; }
    .page-intro .sub { margin-top: 14px; font-size: 15px; color: var(--ink-3); }

    .regions { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    @media (max-width: 760px) { .regions { grid-template-columns: 1fr; } }
    .region {
      background: var(--ink); color: #fff;
      border-radius: 16px; padding: 32px 30px;
      position: relative; overflow: hidden;
    }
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
export class PresenceComponent {
  regions: Region[] = [
    { name: 'United Kingdom', tag: 'Oxford Headquarters', body: 'Centre of global academic and professional excellence.' },
    { name: 'Middle East', tag: 'Regional Operations', body: 'Strategic presence across key Gulf and Levant markets.' },
    { name: 'International', tag: 'Global Partner Network', body: 'Institutional collaborations spanning multiple continents.' },
    { name: 'Cisco Global', tag: 'Networking Academy', body: 'Globally recognised certifications delivered worldwide.' },
  ];
}
