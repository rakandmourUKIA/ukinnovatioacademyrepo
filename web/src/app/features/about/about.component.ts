import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap intro-grid">
        <div class="intro-visual" aria-hidden="true">
          <img class="crest" src="assets/uia-mark.png" alt="" />
          <span class="intro-visual-tag">Learn · Innovate · Lead</span>
        </div>
        <div class="intro-copy">
          <span class="eyebrow">Executive Summary</span>
          <h1>About <em>UK Innovation Academy</em>.</h1>
          <p>UK Innovation Academy (UKIA) is a United Kingdom–based international organisation at the forefront of executive education, professional development, strategic advisory, and innovation-led transformation.</p>
        </div>
      </div>
    </section>

    <section id="about">
      <div class="wrap about">
        <div>
          <span class="eyebrow">Who we are</span>
          <h2 style="margin-top:18px">Excellence <em>without borders</em>.</h2>
          <p>Founded as the international expansion of PCT Group — established in Jordan in 2011 — UKIA brings together decades of cross-sector expertise with UK standards of excellence to deliver programmes and solutions that are globally relevant and locally impactful.</p>
          <p style="margin-top:16px">The Academy partners with governments, universities, multinational corporations, and professional communities across the United Kingdom, the Middle East, and international markets to deliver high-impact outcomes that strengthen capability, advance institutional performance, and accelerate sustainable growth.</p>
          <p style="margin-top:16px">UKIA is an official member of the Cisco Networking Academy programme, enabling access to internationally recognised digital learning pathways and jointly awarded certifications in AI, cybersecurity, data science, and digital transformation.</p>

          <div class="cisco-callout">
            <span class="eyebrow" style="color:var(--gold)">Official Cisco Networking Academy Partner</span>
            <p>Participants in UKIA programmes receive a jointly recognised certificate from both Cisco Networking Academy and UK Innovation Academy — providing credentials with global professional standing.</p>
          </div>
        </div>

        <div class="mv">
          <div class="mv-block">
            <span class="eyebrow">Mission</span>
            <p>To empower individuals and organisations through world-class training, strategic advisory, and innovation-driven solutions that deliver sustainable and measurable impact.</p>
          </div>
          <div class="mv-block">
            <span class="eyebrow">Vision</span>
            <p>To be a globally recognised, UK-based leader in learning, advisory, and transformation — shaping the future of organisations and economies through excellence.</p>
          </div>
          <div class="mv-block">
            <span class="eyebrow">Core values</span>
            <ul class="values">
              <li *ngFor="let v of values">{{ v }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section id="signup" style="padding-top:0">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">Engage with UKIA</span>
            <h2 style="margin-top:18px">Invest in <em>transformational excellence</em>.</h2>
            <p>We welcome conversations with institutional leaders, senior executives, and decision-makers ready to discuss bespoke partnerships and strategic advisory.</p>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" routerLink="/contact">Contact our team</a>
            <a class="btn btn-ghost btn-lg" routerLink="/courses" style="border-color:rgba(255,255,255,0.25);color:#fff">Explore programmes</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-intro { padding: clamp(40px, 6vw, 88px) 0 clamp(32px, 4vw, 56px); }
    .intro-grid {
      display: grid;
      grid-template-columns: 0.85fr 1.15fr;
      gap: clamp(32px, 5vw, 72px);
      align-items: center;
    }
    @media (max-width: 900px) { .intro-grid { grid-template-columns: 1fr; } }

    .intro-visual {
      position: relative;
      aspect-ratio: 4 / 5;
      border-radius: 18px;
      overflow: hidden;
      background: linear-gradient(160deg, var(--primary), var(--primary-deep));
      display: grid;
      place-items: center;
    }
    .intro-visual::before {
      content: "";
      position: absolute; inset: 0;
      background-image: radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0);
      background-size: 26px 26px;
    }
    .intro-visual .crest {
      width: 56%;
      max-width: 240px;
      filter: brightness(2.2) saturate(0.5);
      opacity: 0.92;
      position: relative;
    }
    .intro-visual-tag {
      position: absolute;
      bottom: 22px; left: 0; right: 0;
      text-align: center;
      font-family: var(--f-mono);
      font-size: 10px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--gold);
    }
    @media (max-width: 900px) { .intro-visual { aspect-ratio: 16 / 9; } }

    .intro-copy .eyebrow { }
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 18ch; }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 56ch; font-size: 17px; margin: 0; }

    .about h2 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .about p { color: var(--ink-2); font-size: 16px; line-height: 1.6; }

    .cisco-callout {
      margin-top: 28px;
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
export class AboutComponent {
  values = ['Excellence', 'Integrity', 'Innovation', 'Partnership', 'Impact'];
}
