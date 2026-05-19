import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-certificates',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Certificates</span>
        <h1>Credentials that <em>land</em> on hiring managers' desks.</h1>
        <p>Digitally signed. Blockchain-anchored. Shareable to LinkedIn in one click. Externally accredited credentials issued in parallel where applicable.</p>
      </div>
    </section>

    <section id="certificates">
      <div class="wrap">
        <div class="cert-showcase">
          <div>
            <span class="eyebrow">Why our certificates matter</span>
            <h2>Every credential, <em>verifiable</em> for life.</h2>
            <p>Every UK Innovation Academy certificate is digitally signed, verifiable on our public registry, and shareable directly to LinkedIn — no PDF chasing, no expired links.</p>
            <div class="cert-features">
              <div class="cert-feature">Issued under our own awarding body, recognised in 47 countries</div>
              <div class="cert-feature">Blockchain-anchored verification with public unique ID</div>
              <div class="cert-feature">One-click LinkedIn add and CV-ready PDF download</div>
              <div class="cert-feature">Externally-accredited credentials issued in parallel</div>
            </div>
            <a class="btn btn-gold btn-lg" routerLink="/courses">Browse certified courses</a>
          </div>
          <div class="cert-stack">
            <div class="cert-mock cert-mock-back-1"></div>
            <div class="cert-mock cert-mock-back-2"></div>
            <div class="cert-mock cert-mock-front">
              <div class="cert-mock-head">
                <span>UK Innovation Academy</span>
                <span>UIA-2026-05-7421</span>
              </div>
              <img class="cert-mock-crest" src="assets/uia-mark.png" alt="" />
              <div class="cert-mock-body">
                <div class="for">This certifies that</div>
                <div class="who">Eleanor M. Whitfield</div>
                <div class="for">has successfully completed</div>
                <div class="course">Applied Generative AI for Business Leaders</div>
              </div>
              <div class="cert-mock-foot">
                <div class="left">
                  <div class="signature">D. Pemberton</div>
                  <div>Director, Awarding</div>
                </div>
                <div class="cert-seal">UIA<br/>SEAL</div>
                <div class="right">
                  <div class="signature">A. Reyes</div>
                  <div>Head, Faculty</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section id="signup">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">Get started</span>
            <h2 style="margin-top:18px">Earn a credential that <em>actually counts</em>.</h2>
            <p>Get £50 off your first course and a free 30-minute call with one of our learning advisors.</p>
          </div>
          <form class="cta-form" (submit)="$event.preventDefault()">
            <input type="email" placeholder="Your work email" />
            <button type="submit" class="btn">Create my free account</button>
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
      max-width: 16ch;
    }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 60ch; font-size: 17px; margin: 0; }
  `],
})
export class CertificatesComponent {}
