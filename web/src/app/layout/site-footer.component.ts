import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../core/services/page-content.service';

const DEFAULTS: Record<string, string> = {
  'contact.location': 'Oxford, OX4 4GP, United Kingdom',
  'contact.email': 'Info@ukinnovationacademy.co.uk',
  'contact.phone': '+44 7466 818 164',
  'contact.website': 'ukinnovationacademy.co.uk',
  'brand.name': 'UK Innovation Academy',
  'brand.tagline': 'Learn · Innovate · Lead',
  'bottom.copyright': '© 2026 UK Innovation Academy Ltd · ukinnovationacademy.co.uk',
};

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
              <img class="brand-mark-img" src="assets/uia-mark.png" alt="UIA crest" />
              <span class="brand-text">
                <span class="brand-name">{{ c('brand.name') }}</span>
                <span class="brand-tag">{{ c('brand.tagline') }}</span>
              </span>
            </a>
            <ul class="footer-contact">
              <li>{{ c('contact.location') }}</li>
              <li><a [href]="'mailto:' + c('contact.email')">{{ c('contact.email') }}</a></li>
              <li><a [href]="'tel:' + telHref()">{{ c('contact.phone') }}</a></li>
              <li><a [href]="'https://' + c('contact.website')" target="_blank" rel="noopener">{{ c('contact.website') }}</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Learn</h5>
            <ul>
              <li><a routerLink="/courses">All courses</a></li>
              <li><a routerLink="/certificates">Certifications</a></li>
              <li><a routerLink="/consultancy">Consultancy services</a></li>
              <li><a routerLink="/sectors">Organisations we serve</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Business</h5>
            <ul>
              <li><a routerLink="/services">For teams</a></li>
              <li><a href="#">Bespoke training</a></li>
              <li><a routerLink="/partner">Partner with us</a></li>
              <li><a routerLink="/presence">Global presence</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Company</h5>
            <ul>
              <li><a routerLink="/about">About</a></li>
              <li><a routerLink="/our-people">Our People</a></li>
              <li><a routerLink="/presence">Centres</a></li>
              <li><a routerLink="/visitor-map">Visitor map</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Press</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Support</h5>
            <ul>
              <li><a routerLink="/faq">FAQ</a></li>
              <li><a routerLink="/contact">Contact</a></li>
              <li><a href="#">Help centre</a></li>
              <li><a href="#">Verify a certificate</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bot">
          <span>{{ c('bottom.copyright') }}</span>
          <div style="display:flex;gap:18px">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-contact {
      list-style: none; padding: 0; margin: 18px 0 0;
      display: grid; gap: 8px;
    }
    .footer-contact li {
      font-size: 13.5px;
      color: oklch(0.78 0.02 260);
      line-height: 1.45;
    }
    .footer-contact li a { color: oklch(0.78 0.02 260); }
    .footer-contact li a:hover { color: #fff; }
  `],
})
export class SiteFooterComponent implements OnInit {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});
  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }
  telHref(): string { return (this.c('contact.phone') || '').replace(/[^+\d]/g, ''); }
  ngOnInit() { this.pages.get('footer').subscribe((c) => this.content.set(c)); }
}
