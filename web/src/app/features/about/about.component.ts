import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Pillar { no: string; title: string; points: string[]; }
interface Reason { no: string; title: string; body: string; }
interface Region { name: string; tag: string; body: string; }

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Executive Summary</span>
        <h1>About <em>UK Innovation Academy</em>.</h1>
        <p>UKIA is a United Kingdom–based international organisation at the forefront of executive education, professional development, strategic advisory, and innovation-led transformation.</p>
      </div>
    </section>

    <!-- STORY + MISSION/VISION/VALUES -->
    <section id="about">
      <div class="wrap about">
        <div>
          <span class="eyebrow">Our story</span>
          <h2 style="margin-top:18px">Excellence <em>without borders</em>.</h2>
          <p>Founded as the international expansion of PCT Group — established in Jordan in 2011 — UKIA brings together decades of cross-sector expertise with UK standards of excellence to deliver programmes and solutions that are globally relevant and locally impactful.</p>
          <p style="margin-top:16px">The Academy partners with governments, universities, multinational corporations, and professional communities across the United Kingdom, the Middle East, and international markets to strengthen capability, advance institutional performance, and accelerate sustainable growth.</p>
          <div class="about-stats">
            <div class="about-stat"><div class="num">2011</div><div class="lbl">Established</div></div>
            <div class="about-stat"><div class="num">5</div><div class="lbl">Core service pillars</div></div>
            <div class="about-stat"><div class="num">UK</div><div class="lbl">Oxford headquarters</div></div>
            <div class="about-stat"><div class="num">Cisco</div><div class="lbl">Networking Academy partner</div></div>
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
            <div class="values">
              <span *ngFor="let v of values">{{ v }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CISCO PARTNER -->
    <section style="padding-top:0">
      <div class="wrap">
        <div class="cisco">
          <div>
            <span class="eyebrow" style="color:var(--gold)">Official Cisco Networking Academy Partner</span>
            <h2 style="margin-top:14px">Globally recognised, <em>jointly awarded</em>.</h2>
            <p>UKIA is an official member of the Cisco Networking Academy programme, enabling access to internationally recognised digital learning pathways and jointly awarded certifications in AI, cybersecurity, data science, and digital transformation. Participants receive a jointly recognised certificate from both Cisco Networking Academy and UK Innovation Academy — credentials with global professional standing.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- SERVICE PILLARS -->
    <section id="pillars">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Core Service Pillars</span>
            <h2 style="margin-top:18px">What we <em>deliver</em>.</h2>
          </div>
          <p>Five integrated service pillars spanning education, advisory, transformation, partnerships and assessment.</p>
        </div>
        <div class="cats">
          <div *ngFor="let p of pillars" class="cat">
            <div class="cat-icon">{{ p.no }}</div>
            <h3>{{ p.title }}</h3>
            <ul class="pill-list">
              <li *ngFor="let pt of p.points">{{ pt }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- INDUSTRIES -->
    <section id="sectors" style="padding-top:0">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Industries &amp; Client Sectors</span>
            <h2 style="margin-top:18px">Organisations we <em>serve</em>.</h2>
          </div>
          <p>Impact across five distinct client sectors — from governments and public institutions to emerging leaders in the private sector.</p>
        </div>
        <div class="sectors">
          <div *ngFor="let s of sectors; let i = index" class="sector">
            <span class="sector-no">{{ pad(i + 1) }}</span>
            <span class="sector-name">{{ s }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- WHY PARTNER -->
    <section id="why" style="padding-top:0">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Strategic Partnership Rationale</span>
            <h2 style="margin-top:18px">Why partner with <em>UKIA</em>.</h2>
          </div>
          <p>A long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth.</p>
        </div>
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

    <!-- GLOBAL PRESENCE -->
    <section id="presence" style="padding-top:0">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Global Presence</span>
            <h2 style="margin-top:18px">Where we <em>operate</em>.</h2>
          </div>
          <p>Headquartered in Oxford — one of the world's foremost centres of academic and intellectual excellence — bridging global standards with on-the-ground delivery.</p>
        </div>
        <div class="regions">
          <div *ngFor="let g of regions" class="region">
            <h3>{{ g.name }}</h3>
            <span class="region-tag">{{ g.tag }}</span>
            <p>{{ g.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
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
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 18ch; }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 64ch; font-size: 17px; margin: 0; }

    .mv { display: flex; flex-direction: column; gap: 24px; }
    .mv-block { border-left: 2px solid var(--gold); padding-left: 20px; }
    .mv-block p { color: var(--ink-2); font-size: 15px; margin: 10px 0 0; line-height: 1.6; }
    .values { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .values span { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; background: var(--bg-2); border: 1px solid var(--line); color: var(--ink-2); padding: 6px 12px; border-radius: 999px; }

    .cisco { background: var(--ink); color: #fff; border-radius: 20px; padding: clamp(36px, 5vw, 64px); position: relative; overflow: hidden; }
    .cisco::before { content: ""; position: absolute; top: -40%; right: -10%; width: 55%; aspect-ratio: 1; background: radial-gradient(circle, color-mix(in oklab, var(--gold) 28%, transparent), transparent 65%); pointer-events: none; }
    .cisco h2 { font-size: clamp(28px, 3.4vw, 44px); letter-spacing: -0.03em; }
    .cisco h2 em { font-style: italic; color: var(--gold); font-weight: 400; }
    .cisco p { color: oklch(0.82 0.02 260); max-width: 70ch; margin: 16px 0 0; font-size: 16px; line-height: 1.6; position: relative; }

    .pill-list { list-style: none; padding: 0; margin: 4px 0 0; display: grid; gap: 8px; }
    .pill-list li { color: var(--ink-3); font-size: 13.5px; line-height: 1.5; padding-left: 16px; position: relative; }
    .pill-list li::before { content: "—"; position: absolute; left: 0; color: var(--gold-deep); }
    .cat h3 { min-height: auto; }

    .sectors { display: grid; gap: 0; border-top: 1px solid var(--line); }
    .sector { display: flex; align-items: center; gap: 22px; padding: 22px 4px; border-bottom: 1px solid var(--line); }
    .sector-no { font-family: var(--f-mono); font-size: 12px; color: var(--gold-deep); letter-spacing: 0.08em; }
    .sector-name { font-family: var(--f-display); font-size: clamp(18px, 2vw, 26px); font-weight: 500; letter-spacing: -0.015em; }

    .reasons { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--line-2); border: 1px solid var(--line-2); border-radius: var(--radius); overflow: hidden; }
    @media (max-width: 800px) { .reasons { grid-template-columns: 1fr; } }
    .reason { background: var(--bg); padding: 28px 26px; display: flex; gap: 18px; }
    .reason-no { font-family: var(--f-display); font-size: 32px; font-weight: 600; color: var(--gold-deep); line-height: 1; letter-spacing: -0.03em; }
    .reason h3 { font-size: 18px; font-weight: 500; letter-spacing: -0.01em; margin: 0 0 6px; }
    .reason p { color: var(--ink-3); font-size: 14px; line-height: 1.55; margin: 0; }

    .regions { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    @media (max-width: 900px) { .regions { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 560px) { .regions { grid-template-columns: 1fr; } }
    .region { background: var(--ink); color: #fff; border-radius: 14px; padding: 24px; }
    .region h3 { font-size: 18px; font-weight: 500; letter-spacing: -0.01em; }
    .region-tag { display: block; font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--gold); margin: 8px 0 10px; }
    .region p { color: oklch(0.78 0.02 260); font-size: 13px; line-height: 1.5; margin: 0; }

    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class AboutComponent {
  values = ['Excellence', 'Integrity', 'Innovation', 'Partnership', 'Impact'];

  pillars: Pillar[] = [
    { no: '01', title: 'Executive Education & Professional Development', points: ['Senior leadership and executive development programmes', 'Technical and management capacity-building', 'Cisco Networking Academy certified pathways', 'Bespoke corporate training solutions', 'Workshops, seminars and immersive learning labs'] },
    { no: '02', title: 'Consultancy & Strategic Advisory', points: ['Corporate and public sector strategic advisory', 'Organisational strategy design and execution', 'Transformation and performance improvement', 'Governance, compliance and risk frameworks', 'Institutional development and accreditation support'] },
    { no: '03', title: 'Innovation & Digital Transformation', points: ['Enterprise innovation strategy and design', 'End-to-end digital transformation programmes', 'Business process optimisation', 'Technology advisory and implementation support', 'Change leadership and adoption frameworks'] },
    { no: '04', title: 'Partnerships & International Engagement', points: ['Strategic institutional and corporate partnerships', 'International collaboration and exchange programmes', 'High-level conferences, forums and summits', 'Investment facilitation and introductions', 'Trade missions and governmental delegations'] },
    { no: '05', title: 'Assessment & Consultancy Services', points: ['Management consultancy', 'Excellence consultancy', 'Quality assurance & assessment', 'Organisational excellence assessment', 'International benchmarking and accreditation'] },
  ];

  sectors = [
    'Government & Public Sector Ministries',
    'Universities, Colleges & Academic Institutions',
    'Multinational Corporations & Global Enterprises',
    'SMEs, High-Growth Startups & Innovation Ventures',
    'Senior Professionals, Executives & Emerging Leaders',
  ];

  reasons: Reason[] = [
    { no: '01', title: 'UK Excellence, Global Reach', body: 'Headquartered in Oxford with active delivery capability across the United Kingdom, the Middle East, and international partner markets.' },
    { no: '02', title: 'Outcome-Driven Engagement', body: 'Every programme, advisory mandate and consultancy engagement is designed around measurable institutional outcomes — not outputs.' },
    { no: '03', title: 'Established Partnerships', body: 'Access to a trusted network of academic institutions, corporate partners and governmental bodies built over more than a decade of practice.' },
    { no: '04', title: 'Cisco-Recognised Certifications', body: 'Jointly awarded credentials from Cisco Networking Academy and UKIA provide professionals with globally portable, industry-recognised qualifications.' },
    { no: '05', title: 'Future-Ready Methodology', body: 'A forward-looking, innovation-led approach integrating AI, digital transformation and emerging best practice into every client engagement.' },
    { no: '06', title: 'Long-Term Strategic Partnership', body: "UKIA positions itself as a long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth." },
  ];

  regions: Region[] = [
    { name: 'United Kingdom', tag: 'Oxford Headquarters', body: 'Centre of global academic and professional excellence.' },
    { name: 'Middle East', tag: 'Regional Operations', body: 'Strategic presence across key Gulf and Levant markets.' },
    { name: 'International', tag: 'Global Partner Network', body: 'Institutional collaborations spanning multiple continents.' },
    { name: 'Cisco Global', tag: 'Networking Academy', body: 'Globally recognised certifications delivered worldwide.' },
  ];

  pad(n: number): string { return String(n).padStart(2, '0'); }
}
