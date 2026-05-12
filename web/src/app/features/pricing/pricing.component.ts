import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Pricing</span>
        <h1>Simple <em>pricing</em>. Pay per course or unlock everything.</h1>
        <p>Volume discounts on team plans of 10+ seats. Apprenticeship-levy options available for eligible UK programmes.</p>
      </div>
    </section>

    <section id="pricing">
      <div class="wrap">
        <div class="pricing">
          <div class="plan">
            <h3>Per course</h3>
            <div class="price-line"><span class="num">£695</span><span class="per">/ FROM</span></div>
            <p>Pay only for the courses you take. Includes assessment, certificate and 12 months access.</p>
            <ul>
              <li>One certificate per course</li>
              <li>Mentor email support</li>
              <li>Free first exam re-sit</li>
              <li>VAT receipts for self-funders</li>
            </ul>
            <a class="btn btn-ghost" routerLink="/courses">Browse catalogue</a>
          </div>
          <div class="plan" data-featured="true">
            <h3>Academy unlimited</h3>
            <div class="price-line"><span class="num">£89</span><span class="per">/ MONTH</span></div>
            <p>Unlimited self-paced courses, plus two live cohort enrolments per quarter. Cancel anytime.</p>
            <ul>
              <li>All 240+ courses included</li>
              <li>2 live cohorts per quarter</li>
              <li>Quarterly career mentor 1:1</li>
              <li>Unlimited certificates</li>
            </ul>
            <a class="btn btn-gold" routerLink="/contact">Start 14-day trial</a>
          </div>
          <div class="plan">
            <h3>For business</h3>
            <div class="price-line"><span class="num">Custom</span></div>
            <p>Bespoke learning paths for teams of 10 to 10,000+. Bring-your-own LMS or use ours.</p>
            <ul>
              <li>Volume licensing (10+ seats)</li>
              <li>Custom content &amp; branding</li>
              <li>LMS / SCORM integration</li>
              <li>Dedicated success manager</li>
            </ul>
            <a class="btn btn-ghost" routerLink="/contact">Talk to sales</a>
          </div>
        </div>
      </div>
    </section>

    <section id="signup">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">Not sure which plan?</span>
            <h2 style="margin-top:18px">Get a <em>tailored</em> recommendation.</h2>
            <p>Tell us about your role or team size and we'll send back a one-page recommendation within 24 hours.</p>
          </div>
          <form class="cta-form" (submit)="$event.preventDefault()">
            <input type="email" placeholder="Your work email" />
            <button type="submit" class="btn">Send me a recommendation</button>
            <span class="small">No card required · GDPR · UK-hosted</span>
          </form>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-intro {
      padding: clamp(40px, 6vw, 88px) 0 clamp(32px, 4vw, 56px);
    }
    .page-intro h1 {
      font-size: clamp(40px, 5vw, 72px);
      line-height: 1.04;
      letter-spacing: -0.03em;
      margin: 18px 0 18px;
      font-weight: 400;
      max-width: 18ch;
    }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 60ch; font-size: 17px; margin: 0; }
  `],
})
export class PricingComponent {}
