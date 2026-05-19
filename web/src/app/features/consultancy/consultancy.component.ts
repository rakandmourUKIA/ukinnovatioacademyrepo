import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Service { badge: string; title: string; body: string; }

@Component({
  selector: 'app-consultancy',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Consultancy Services</span>
        <h1>Driving <em>organisational excellence</em>.</h1>
        <p>Strategic and operational advisory that strengthens governance, institutional performance, and sustainable growth — aligned with international benchmarks and accreditation standards.</p>
      </div>
    </section>

    <section id="consultancy" style="padding-top:0">
      <div class="wrap">
        <div class="svc-grid">
          <div *ngFor="let s of services" class="svc">
            <span class="svc-badge">{{ s.badge }}</span>
            <div>
              <h3>{{ s.title }}</h3>
              <p>{{ s.body }}</p>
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
            <h2 style="margin-top:18px">Raise your <em>institutional performance</em>.</h2>
            <p>Talk to our advisory team about excellence frameworks, quality assurance, and organisational assessment.</p>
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
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 18ch; }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 66ch; font-size: 17px; margin: 0; line-height: 1.6; }

    .svc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 800px) { .svc-grid { grid-template-columns: 1fr; } }
    .svc {
      background: var(--bg); border: 1px solid var(--line);
      border-radius: var(--radius); padding: 30px 28px;
      display: flex; gap: 20px;
    }
    .svc-badge {
      flex-shrink: 0;
      width: 46px; height: 46px;
      display: grid; place-items: center;
      background: var(--ink); color: var(--gold);
      border-radius: 12px;
      font-family: var(--f-display); font-weight: 600; font-size: 20px;
    }
    .svc h3 { font-size: 19px; font-weight: 500; letter-spacing: -0.015em; margin: 4px 0 8px; }
    .svc p { color: var(--ink-3); font-size: 14.5px; line-height: 1.6; margin: 0; }

    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class ConsultancyComponent {
  services: Service[] = [
    { badge: 'M', title: 'Management Consultancy', body: 'Strategic and operational advisory designed to improve governance, organisational effectiveness, efficiency, and sustainable institutional performance.' },
    { badge: 'E', title: 'Excellence Consultancy', body: 'Supporting organisations in designing and implementing recognised excellence frameworks, institutional development strategies, and continuous performance improvement.' },
    { badge: 'Q', title: 'Quality Assurance & Assessment', body: 'Structured QA reviews, independent performance evaluations, and assessment frameworks aligned with international benchmarks, standards, and accreditation requirements.' },
    { badge: 'O', title: 'Organisational Excellence Assessment', body: 'Comprehensive assessments that evaluate organisational maturity, operational effectiveness, leadership capability, strategic alignment, and institutional performance outcomes.' },
  ];
}
