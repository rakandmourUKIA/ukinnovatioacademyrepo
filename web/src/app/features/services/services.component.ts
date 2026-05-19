import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Pillar { no: string; title: string; points: string[]; }

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Core Service Pillars</span>
        <h1>What we <em>deliver</em>.</h1>
        <p>Integrated service pillars spanning executive education, advisory, transformation, and international engagement — designed around measurable institutional outcomes for teams and organisations.</p>
      </div>
    </section>

    <section id="pillars" style="padding-top:0">
      <div class="wrap">
        <div class="pillars">
          <div *ngFor="let p of pillars" class="pillar">
            <span class="pillar-no">{{ p.no }}</span>
            <h3>{{ p.title }}</h3>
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
            <span class="eyebrow" style="color:var(--gold)">Engage with UKIA</span>
            <h2 style="margin-top:18px">Build capability for <em>your team</em>.</h2>
            <p>Talk to our team about bespoke programmes, advisory mandates, and institutional engagement across all service areas.</p>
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
    .page-intro p { color: var(--ink-2); max-width: 66ch; font-size: 17px; margin: 0; line-height: 1.6; }

    .pillars { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 800px) { .pillars { grid-template-columns: 1fr; } }
    .pillar {
      background: var(--bg); border: 1px solid var(--line);
      border-radius: var(--radius); padding: 32px 30px;
    }
    .pillar-no { font-family: var(--f-display); font-size: 30px; font-weight: 600; color: var(--gold-deep); letter-spacing: -0.03em; line-height: 1; }
    .pillar h3 { font-size: 21px; font-weight: 500; letter-spacing: -0.015em; margin: 14px 0 16px; }
    .pillar ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 9px; }
    .pillar li { color: var(--ink-3); font-size: 14px; line-height: 1.5; padding-left: 18px; position: relative; }
    .pillar li::before { content: "—"; position: absolute; left: 0; color: var(--gold-deep); }

    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class ServicesComponent {
  pillars: Pillar[] = [
    {
      no: '01',
      title: 'Executive Education & Professional Development',
      points: [
        'Senior leadership and executive development programmes',
        'Technical and management capacity-building',
        'Cisco Networking Academy certified pathways',
        'Bespoke corporate training solutions',
        'Workshops, seminars, and immersive learning labs',
      ],
    },
    {
      no: '02',
      title: 'Consultancy & Strategic Advisory',
      points: [
        'Corporate and public sector strategic advisory',
        'Organisational strategy design and execution',
        'Transformation and performance improvement',
        'Governance, compliance, and risk frameworks',
        'Institutional development and accreditation support',
      ],
    },
    {
      no: '03',
      title: 'Innovation & Digital Transformation',
      points: [
        'Enterprise innovation strategy and design',
        'End-to-end digital transformation programmes',
        'Business process optimisation',
        'Technology advisory and implementation support',
        'Change leadership and adoption frameworks',
      ],
    },
    {
      no: '04',
      title: 'Partnerships & International Engagement',
      points: [
        'Strategic institutional and corporate partnerships',
        'International collaboration and exchange programmes',
        'High-level conferences, forums, and summits',
        'Investment facilitation and introductions',
        'Trade missions and governmental delegations',
      ],
    },
  ];
}
