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
        <span class="eyebrow">Cisco Networking Academy Partner</span>
        <h1>Jointly recognised <em>certifications</em>.</h1>
        <p>UKIA is an official member of the Cisco Networking Academy programme. Participants receive a jointly recognised certificate from both Cisco Networking Academy and UK Innovation Academy — credentials with global professional standing.</p>
      </div>
    </section>

    <section id="certificates">
      <div class="wrap">
        <div class="cert-showcase">
          <div>
            <span class="eyebrow">Why these credentials matter</span>
            <h2>Globally <em>portable</em> qualifications.</h2>
            <p>Through our Cisco Networking Academy membership, learners gain access to internationally recognised digital learning pathways and jointly awarded certifications in AI, cybersecurity, data science, and digital transformation.</p>
            <div class="cert-features">
              <div class="cert-feature">Jointly awarded by Cisco Networking Academy and UKIA</div>
              <div class="cert-feature">Internationally recognised digital learning pathways</div>
              <div class="cert-feature">Industry-recognised, globally portable qualifications</div>
              <div class="cert-feature">Pathways in AI, cybersecurity, data science &amp; transformation</div>
            </div>
            <a class="btn btn-gold btn-lg" routerLink="/courses">Explore certified programmes</a>
          </div>
          <div class="cert-stack">
            <div class="cert-mock cert-mock-back-1"></div>
            <div class="cert-mock cert-mock-back-2"></div>
            <div class="cert-mock cert-mock-front">
              <div class="cert-mock-head">
                <span>UK Innovation Academy</span>
                <span>Cisco Networking Academy</span>
              </div>
              <img class="cert-mock-crest" src="assets/uia-mark.png" alt="" />
              <div class="cert-mock-body">
                <div class="for">This jointly certifies the completion of</div>
                <div class="who">Introduction to Generative AI</div>
                <div class="for">awarded by</div>
                <div class="course">Cisco Networking Academy &amp; UK Innovation Academy</div>
              </div>
              <div class="cert-mock-foot">
                <div class="left">
                  <div class="signature">UKIA</div>
                  <div>UK Innovation Academy</div>
                </div>
                <div class="cert-seal">JOINT<br/>AWARD</div>
                <div class="right">
                  <div class="signature">Cisco</div>
                  <div>Networking Academy</div>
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
            <span class="eyebrow" style="color:var(--gold)">Engage with UKIA</span>
            <h2 style="margin-top:18px">Build globally recognised <em>capability</em>.</h2>
            <p>Speak with our team about Cisco-certified pathways and bespoke programme design for your organisation.</p>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" routerLink="/contact">Contact our team</a>
            <a class="btn btn-ghost btn-lg" routerLink="/courses" style="border-color:rgba(255,255,255,0.25);color:#fff">View programmes</a>
          </div>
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
