import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  template: `
    <footer>
      <div class="wrap">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" href="#">
              <img class="brand-mark-img" src="assets/uia-mark.png" alt="UIA crest" />
              <span class="brand-text">
                <span class="brand-name">UK Innovation Academy</span>
                <span class="brand-tag">Learn · Innovate · Lead</span>
              </span>
            </a>
            <p>Accredited training and certification, delivered globally. Manchester · London · Edinburgh · Birmingham · Dubai · Singapore · Online.</p>
          </div>
          <div class="footer-col">
            <h5>Learn</h5>
            <ul>
              <li><a href="#">All courses</a></li>
              <li><a href="#">Certifications</a></li>
              <li><a href="#">Free resources</a></li>
              <li><a href="#">Apprenticeships</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Business</h5>
            <ul>
              <li><a href="#">For teams</a></li>
              <li><a href="#">Bespoke training</a></li>
              <li><a href="#">Levy funding</a></li>
              <li><a href="#">Case studies</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Company</h5>
            <ul>
              <li><a href="#">About</a></li>
              <li><a href="#">Centres</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Press</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Support</h5>
            <ul>
              <li><a href="#">Contact</a></li>
              <li><a href="#">Help centre</a></li>
              <li><a href="#">Verify a certificate</a></li>
              <li><a href="#">Accessibility</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bot">
          <span>© 2026 UK Innovation Academy Ltd · Co. No. 09214477 · ukinnovationacademy.co.uk</span>
          <div style="display:flex;gap:18px">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooterComponent {}
