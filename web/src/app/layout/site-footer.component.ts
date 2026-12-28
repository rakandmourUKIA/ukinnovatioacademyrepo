import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../core/services/page-content.service';
import { FooterColumn, NavigationService, isRouterPath } from '../core/services/navigation.service';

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
          @for (col of columns(); track col.heading) {
            <div class="footer-col">
              <h5>{{ col.heading }}</h5>
              <ul>
                @for (l of col.links; track l.id) {
                  <li>
                    @if (isRouter(l.path)) {
                      <a
                        [routerLink]="l.path"
                        [attr.target]="l.opensInNewTab ? '_blank' : null"
                      >{{ l.label }}</a>
                    } @else {
                      <a
                        [href]="l.path"
                        [attr.target]="l.opensInNewTab ? '_blank' : null"
                        rel="noopener"
                      >{{ l.label }}</a>
                    }
                  </li>
                }
              </ul>
            </div>
          }
        </div>
        <div class="footer-bot">
          <span>{{ c('bottom.copyright') }}</span>
          <nav class="footer-legal" aria-label="Footer links">
            <a routerLink="/sitemap">Sitemap</a>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </nav>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-legal { display: flex; flex-wrap: wrap; gap: 12px 18px; }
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
  private navigation = inject(NavigationService);
  private content = signal<Record<string, string>>({});

  /** CMS-managed link columns; the service falls back to the original links. */
  columns = signal<FooterColumn[]>([]);
  isRouter = isRouterPath;

  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }
  telHref(): string { return (this.c('contact.phone') || '').replace(/[^+\d]/g, ''); }

  ngOnInit() {
    this.pages.get('footer').subscribe((c) => this.content.set(c));
    this.navigation.footerColumns().subscribe((cols) => this.columns.set(cols));
  }
}
