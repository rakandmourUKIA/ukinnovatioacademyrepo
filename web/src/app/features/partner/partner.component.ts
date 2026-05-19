import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Reason { no: string; title: string; body: string; }

@Component({
  selector: 'app-partner',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Strategic Partnership Rationale</span>
        <h1>Why partner with <em>UKIA</em>.</h1>
        <p>A long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth.</p>
      </div>
    </section>

    <section id="why" style="padding-top:0">
      <div class="wrap">
        <div class="reasons">
          <div *ngFor="let r of reasons" class="reason">
            <span class="reason-no">{{ r.no }}</span>
            <div>
              <h3>{{ r.title }}</h3>
              <p>{{ r.body }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="signup" style="padding-top:0">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">Engage with UKIA</span>
            <h2 style="margin-top:18px">Build a <em>strategic partnership</em>.</h2>
            <p>We welcome conversations with institutional leaders, senior executives, and decision-makers ready to invest in transformational excellence.</p>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" routerLink="/contact">Contact our team</a>
            <a class="btn btn-ghost btn-lg" routerLink="/about" style="border-color:rgba(255,255,255,0.25);color:#fff">About UKIA</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-intro { padding: clamp(48px, 7vw, 104px) 0 clamp(28px, 4vw, 48px); }
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 18ch; }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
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
export class PartnerComponent {
  reasons: Reason[] = [
    { no: '01', title: 'UK Excellence, Global Reach', body: 'Headquartered in Oxford with active delivery capability across the United Kingdom, the Middle East, and international partner markets.' },
    { no: '02', title: 'Outcome-Driven Engagement', body: 'Every programme, advisory mandate, and consultancy engagement is designed around measurable institutional outcomes — not outputs.' },
    { no: '03', title: 'Established Partnerships', body: 'Access to a trusted network of academic institutions, corporate partners, and governmental bodies built over more than a decade of practice.' },
    { no: '04', title: 'Cisco-Recognised Certifications', body: 'Jointly awarded credentials from Cisco Networking Academy and UKIA provide professionals with globally portable, industry-recognised qualifications.' },
    { no: '05', title: 'Future-Ready Methodology', body: 'A forward-looking, innovation-led approach integrating AI, digital transformation, and emerging best practice into every client engagement.' },
    { no: '06', title: 'Long-Term Strategic Partnership', body: "UKIA positions itself as a long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth." },
  ];
}
