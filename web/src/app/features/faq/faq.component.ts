import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FAQS } from '../home/data';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">FAQ</span>
        <h1>Common questions, <em>straight</em> answers.</h1>
        <p>Can't see your question? Our team replies to enquiries within one working day — reach us any time at <a href="mailto:Info&#64;ukinnovationacademy.co.uk">Info&#64;ukinnovationacademy.co.uk</a>.</p>
      </div>
    </section>

    <section id="faq" style="padding-top:0">
      <div class="wrap">
        <div class="faq-list">
          <details *ngFor="let f of faqs; let i = index" class="faq-item" [attr.open]="i === 0 ? '' : null">
            <summary class="faq-q">{{ f.q }}</summary>
            <div class="faq-a">{{ f.a }}</div>
          </details>
        </div>
      </div>
    </section>

    <section id="signup" style="padding-top:0">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">Still have questions?</span>
            <h2 style="margin-top:18px">Talk to <em>our team</em>.</h2>
            <p>We welcome conversations with institutional leaders, senior executives, and decision-makers across all service areas.</p>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" routerLink="/contact">Contact us</a>
            <a class="btn btn-ghost btn-lg" routerLink="/courses" style="border-color:rgba(255,255,255,0.25);color:#fff">Explore programmes</a>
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
    .page-intro p a { color: var(--gold-deep); }
    .page-intro p a:hover { text-decoration: underline; }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class FaqComponent {
  faqs = FAQS;
}
