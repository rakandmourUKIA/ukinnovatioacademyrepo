import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MENU_LINKS } from '../features/home/data';
import { CatalogService } from '../core/services/catalog.service';
import { CustomerAuthService } from '../core/customer-auth/customer-auth.service';

const DEFAULT_TICKER = [
  'Official Cisco Networking Academy Partner',
  'Established 2011 · Oxford, United Kingdom',
  'Executive education · Advisory · Transformation',
  'Excellence Without Borders',
  'Jointly recognised Cisco + UKIA certifications',
];

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <!-- TOP STRIP -->
    <div class="topstrip">
      <div class="wrap topstrip-inner">
        <div class="ticker">
          <span *ngFor="let t of marquee()">{{ t }}</span>
        </div>
        <div class="topstrip-region">
          <span class="pick">🇬🇧 UK</span>
          <span class="pick">GBP £</span>
        </div>
      </div>
    </div>


    <!-- NAV -->
    <nav class="nav">
      <div class="wrap nav-inner">
        <a class="brand" routerLink="/" aria-label="UK Innovation Academy home" (click)="closeMobileMenu()">
          <img class="brand-mark-img" src="assets/uk-innovation-academy-logo.png" alt="UIA crest" />
          <span class="brand-text">
            <span class="brand-name">UK Innovation Academy</span>
            <span class="brand-tag">Learn · Innovate · Lead</span>
          </span>
        </a>

        <div class="nav-links">
          <a
            *ngFor="let l of menuLinks"
            [routerLink]="l.path"
            routerLinkActive="active"
          >
            {{ l.label }}
          </a>
        </div>

        <div class="nav-cta">
          @if (auth.isAuthenticated()) {
            <a class="btn btn-ghost btn-sm" routerLink="/dashboard">My dashboard</a>
            <a class="btn btn-primary btn-sm" routerLink="/courses">Enrol now</a>
          } @else {
            <a class="btn btn-ghost btn-sm" routerLink="/login">Sign in</a>
            <a class="btn btn-primary btn-sm" routerLink="/signup">Enrol now</a>
          }
        </div>

        <button
          type="button"
          class="mobile-menu-toggle"
          aria-controls="mobile-menu"
          [attr.aria-expanded]="mobileMenuOpen()"
          (click)="toggleMobileMenu()"
        >
          Menu
        </button>
      </div>

      <div id="mobile-menu" class="mobile-menu" *ngIf="mobileMenuOpen()">
        <div class="wrap mobile-menu-inner">
          <a
            *ngFor="let l of menuLinks"
            [routerLink]="l.path"
            routerLinkActive="active"
            (click)="closeMobileMenu()"
          >
            {{ l.label }}
          </a>

          <a
            *ngIf="auth.isAuthenticated(); else mobileSignIn"
            routerLink="/dashboard"
            (click)="closeMobileMenu()"
          >
            My dashboard
          </a>

          <ng-template #mobileSignIn>
            <a routerLink="/login" (click)="closeMobileMenu()">Sign in</a>
          </ng-template>
          <a routerLink="/signup" (click)="closeMobileMenu()">Enrol now</a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .nav-links a.active { color: var(--primary); }
  `],
})
export class SiteHeaderComponent implements OnInit {
  private catalog = inject(CatalogService);
  auth = inject(CustomerAuthService);
  menuLinks = MENU_LINKS;

  mobileMenuOpen = signal(false);

  private items = signal<string[]>(DEFAULT_TICKER);

  toggleMobileMenu() {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
  }

  // Doubled so the CSS marquee (translateX(-50%)) loops seamlessly.
  marquee = computed(() => {
    const list = this.items();
    return list.length ? [...list, ...list] : [];
  });

  ngOnInit() {
    this.catalog.ticker().subscribe({
      next: (rows) => {
        const texts = (rows ?? [])
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((r) => r.text)
          .filter(Boolean);
        if (texts.length) this.items.set(texts);
      },
      error: () => {
        /* keep DEFAULT_TICKER fallback */
      },
    });
  }
}
