import { Component, HostListener, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { NavLink, NavigationService, isRouterPath } from '../core/services/navigation.service';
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
        <a class="brand" routerLink="/" aria-label="UK Innovation Academy home">
          <img class="brand-mark-img" src="assets/uia-mark.png" alt="UIA crest" />
          <span class="brand-text">
            <span class="brand-name">UK Innovation Academy</span>
            <span class="brand-tag">Learn · Innovate · Lead</span>
          </span>
        </a>
        <div class="nav-links">
          @for (l of menuLinks(); track l.id) {
            @if (isRouter(l.path)) {
              <a
                [routerLink]="l.path"
                routerLinkActive="active"
                [attr.target]="l.opensInNewTab ? '_blank' : null"
              >{{ l.label }}</a>
            } @else {
              <a
                [href]="l.path"
                [attr.target]="l.opensInNewTab ? '_blank' : null"
                rel="noopener"
              >{{ l.label }}</a>
            }
          }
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
          class="hamburger"
          [class.is-open]="mobileOpen()"
          [attr.aria-label]="mobileOpen() ? 'Close menu' : 'Open menu'"
          [attr.aria-expanded]="mobileOpen()"
          aria-controls="mobile-menu-panel"
          (click)="toggleMobile()"
        >
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
        </button>
      </div>
    </nav>

    <!-- MOBILE MENU OVERLAY + PANEL -->
    <div
      class="mobile-overlay"
      [class.open]="mobileOpen()"
      (click)="closeMobile()"
      aria-hidden="true"
    ></div>

    <aside
      id="mobile-menu-panel"
      class="mobile-panel"
      [class.open]="mobileOpen()"
      [attr.aria-hidden]="!mobileOpen()"
    >
      <nav class="mobile-nav">
        @for (l of menuLinks(); track l.id) {
          @if (isRouter(l.path)) {
            <a
              [routerLink]="l.path"
              routerLinkActive="active"
              [attr.target]="l.opensInNewTab ? '_blank' : null"
              (click)="closeMobile()"
            >{{ l.label }}</a>
          } @else {
            <a
              [href]="l.path"
              [attr.target]="l.opensInNewTab ? '_blank' : null"
              rel="noopener"
              (click)="closeMobile()"
            >{{ l.label }}</a>
          }
        }
      </nav>
      <div class="mobile-cta">
        @if (auth.isAuthenticated()) {
          <a class="btn btn-ghost btn-lg" routerLink="/dashboard" (click)="closeMobile()">My dashboard</a>
          <a class="btn btn-primary btn-lg" routerLink="/courses" (click)="closeMobile()">Enrol now</a>
        } @else {
          <a class="btn btn-ghost btn-lg" routerLink="/login" (click)="closeMobile()">Sign in</a>
          <a class="btn btn-primary btn-lg" routerLink="/signup" (click)="closeMobile()">Enrol now</a>
        }
      </div>
    </aside>
  `,
  styles: [`
    .nav-links a.active { color: var(--primary); }

    /* ────── Hamburger button ────── */
    .hamburger {
      display: none;
      flex-shrink: 0;
      width: 44px; height: 44px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: transparent;
      cursor: pointer;
      padding: 0;
      position: relative;
      transition: border-color 0.18s, background 0.18s;
    }
    .hamburger:hover { background: var(--bg-2); border-color: var(--ink-3); }
    .hamburger:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 3px;
    }
    .hamburger-bar {
      position: absolute;
      left: 12px;
      width: 20px;
      height: 2px;
      background: var(--ink);
      border-radius: 1px;
      transition: transform 0.22s cubic-bezier(.3,.7,.4,1), opacity 0.18s, top 0.22s cubic-bezier(.3,.7,.4,1);
    }
    .hamburger-bar:nth-child(1) { top: 15px; }
    .hamburger-bar:nth-child(2) { top: 21px; }
    .hamburger-bar:nth-child(3) { top: 27px; }
    .hamburger.is-open .hamburger-bar:nth-child(1) { top: 21px; transform: rotate(45deg); }
    .hamburger.is-open .hamburger-bar:nth-child(2) { opacity: 0; }
    .hamburger.is-open .hamburger-bar:nth-child(3) { top: 21px; transform: rotate(-45deg); }

    /* ────── Overlay ────── */
    .mobile-overlay {
      position: fixed; inset: 0;
      background: rgba(15, 23, 42, 0);
      backdrop-filter: blur(0px);
      z-index: 60;
      pointer-events: none;
      transition: background 0.25s ease, backdrop-filter 0.25s ease;
    }
    .mobile-overlay.open {
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(4px);
      pointer-events: auto;
    }

    /* ────── Slide-out panel ────── */
    .mobile-panel {
      position: fixed;
      top: 0; right: 0; bottom: 0;
      width: min(86vw, 360px);
      background: var(--bg);
      border-left: 1px solid var(--line);
      box-shadow: -20px 0 60px -20px rgba(20, 30, 80, 0.25);
      z-index: 70;
      transform: translateX(100%);
      transition: transform 0.32s cubic-bezier(.3,.7,.4,1);
      display: flex; flex-direction: column;
      padding: 88px 28px 32px;
      overflow-y: auto;
      visibility: hidden;
    }
    .mobile-panel.open {
      transform: translateX(0);
      visibility: visible;
    }
    .mobile-nav {
      display: flex; flex-direction: column;
      gap: 4px;
      border-bottom: 1px solid var(--line-2);
      padding-bottom: 18px;
      margin-bottom: 22px;
    }
    .mobile-nav a {
      font-family: var(--f-display);
      font-size: 18px;
      font-weight: 600;
      color: var(--ink);
      padding: 12px 4px;
      border-radius: 8px;
      transition: color 0.15s, background 0.15s;
    }
    .mobile-nav a:hover { background: var(--bg-2); color: var(--primary); }
    .mobile-nav a.active { color: var(--primary); }
    .mobile-cta {
      display: flex; flex-direction: column;
      gap: 10px;
    }
    .mobile-cta .btn { width: 100%; }

    /* ────── Breakpoint ────── */
    @media (max-width: 980px) {
      .hamburger { display: inline-flex; }
      .nav-cta { display: none; }
    }
  `],
})
export class SiteHeaderComponent implements OnInit, OnDestroy {
  private catalog = inject(CatalogService);
  private navigation = inject(NavigationService);
  private router = inject(Router);
  auth = inject(CustomerAuthService);

  /** CMS-managed header menu; the service falls back to the original links. */
  menuLinks = signal<NavLink[]>([]);
  isRouter = isRouterPath;

  mobileOpen = signal(false);

  private items = signal<string[]>(DEFAULT_TICKER);
  private routerSub?: Subscription;

  // Doubled so the CSS marquee (translateX(-50%)) loops seamlessly.
  marquee = computed(() => {
    const list = this.items();
    return list.length ? [...list, ...list] : [];
  });

  constructor() {
    // Lock body scroll while the mobile panel is open so the page beneath
    // doesn't move when the user scrolls inside the panel.
    effect(() => {
      if (typeof document === 'undefined') return;
      document.body.style.overflow = this.mobileOpen() ? 'hidden' : '';
    });
  }

  toggleMobile(): void { this.mobileOpen.update((v) => !v); }
  closeMobile(): void { this.mobileOpen.set(false); }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.mobileOpen()) this.closeMobile();
  }

  ngOnInit() {
    // Belt-and-braces: any in-app navigation closes the menu, even if the
    // link click handler is bypassed somehow (e.g. browser back button).
    this.routerSub = this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.closeMobile());

    this.navigation.header().subscribe((links) => this.menuLinks.set(links));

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

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
    if (typeof document !== 'undefined') document.body.style.overflow = '';
  }
}
