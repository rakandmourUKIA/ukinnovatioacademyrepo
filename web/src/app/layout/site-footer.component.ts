import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer>
      <div class="wrap">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" routerLink="/">
              <img class="brand-mark-img" src="assets/uia-mark.png" alt="UK Innovation Academy crest" />
              <span class="brand-text">
                <span class="brand-name">UK Innovation Academy</span>
                <span class="brand-tag">Learn · Innovate · Lead</span>
              </span>
            </a>
            <p>UK-based international academy for executive education, professional development, strategic advisory and innovation-led transformation. Headquartered in Oxford, United Kingdom. Official Cisco Networking Academy Partner.</p>
          </div>
          <div class="footer-col">
            <h5>Academy</h5>
            <ul>
              <li><a routerLink="/courses">AI &amp; Data programmes</a></li>
              <li><a routerLink="/certificates">Cisco certifications</a></li>
              <li><a routerLink="/about">About UKIA</a></li>
              <li><a routerLink="/contact">Engage with us</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Services</h5>
            <ul>
              <li><a routerLink="/about">Executive education</a></li>
              <li><a routerLink="/about">Strategic advisory</a></li>
              <li><a routerLink="/about">Digital transformation</a></li>
              <li><a routerLink="/about">Partnerships</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Contact</h5>
            <ul>
              <li><a href="mailto:Info&#64;ukinnovationacademy.co.uk">Info&#64;ukinnovationacademy.co.uk</a></li>
              <li><a href="tel:+447466818164">+44 7466 818 164</a></li>
              <li><span>Oxford, OX4 4GP</span></li>
              <li><span>United Kingdom</span></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Recognition</h5>
            <ul>
              <li><span>Official Cisco</span></li>
              <li><span>Networking Academy</span></li>
              <li><span>Partner</span></li>
            </ul>
          </div>
        </div>
        <div class="footer-bot">
          <span>© {{ year }} UK Innovation Academy · Oxford, United Kingdom · ukinnovationacademy.co.uk</span>
          <div style="display:flex;gap:18px">
            <a routerLink="/about">About</a>
            <a routerLink="/contact">Contact</a>
            <a href="https://ukinnovationacademy.co.uk" target="_blank" rel="noopener">Website</a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooterComponent {
  year = new Date().getFullYear();
}
