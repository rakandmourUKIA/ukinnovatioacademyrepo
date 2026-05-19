import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-sectors',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Industries &amp; Client Sectors</span>
        <h1>Organisations we <em>serve</em>.</h1>
        <p>UKIA delivers impact across five distinct client sectors — spanning governments and public institutions to emerging leaders in the private sector.</p>
      </div>
    </section>

    <section id="sectors" style="padding-top:0">
      <div class="wrap">
        <div class="sectors">
          <div *ngFor="let s of sectors; let i = index" class="sector">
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
            <span class="eyebrow" style="color:var(--gold)">Engage with UKIA</span>
            <h2 style="margin-top:18px">Built for <em>your sector</em>.</h2>
            <p>Talk to our team about programmes and advisory tailored to your institution, enterprise, or leadership team.</p>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" routerLink="/contact">Contact our team</a>
            <a class="btn btn-ghost btn-lg" routerLink="/services" style="border-color:rgba(255,255,255,0.25);color:#fff">What we deliver</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-intro { padding: clamp(48px, 7vw, 104px) 0 clamp(28px, 4vw, 48px); }
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 16ch; }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 66ch; font-size: 17px; margin: 0; line-height: 1.6; }

    .sectors { display: grid; gap: 0; border-top: 1px solid var(--line); }
    .sector {
      display: flex; align-items: center; gap: 24px;
      padding: 26px 6px;
      border-bottom: 1px solid var(--line);
      transition: padding-left 0.18s ease;
    }
    .sector:hover { padding-left: 14px; }
    .sector-no { font-family: var(--f-mono); font-size: 13px; color: var(--gold-deep); letter-spacing: 0.08em; flex-shrink: 0; }
    .sector-name { font-family: var(--f-display); font-size: clamp(20px, 2.4vw, 30px); font-weight: 500; letter-spacing: -0.02em; }

    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class SectorsComponent {
  sectors = [
    'Government & Public Sector Ministries',
    'Universities, Colleges & Academic Institutions',
    'Multinational Corporations & Global Enterprises',
    'SMEs, High-Growth Startups & Innovation Ventures',
    'Senior Professionals, Executives & Emerging Leaders',
  ];

  pad(n: number): string { return String(n).padStart(2, '0'); }
}
