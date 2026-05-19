import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MENU_LINKS } from '../features/home/data';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <!-- TOP STRIP -->
    <div class="topstrip">
      <div class="wrap topstrip-inner">
        <div class="ticker">
          <span>240+ accredited courses</span>
          <span>Trusted in 47 countries</span>
          <span>96% first-attempt pass rate</span>
          <span>Next AI cohort · 11 May</span>
          <span>£50 off first course</span>
          <span>240+ accredited courses</span>
          <span>Trusted in 47 countries</span>
          <span>96% first-attempt pass rate</span>
          <span>Next AI cohort · 11 May</span>
          <span>£50 off first course</span>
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
          <a
            *ngFor="let l of menuLinks"
            [routerLink]="l.path"
            routerLinkActive="active"
          >{{ l.label }}</a>
        </div>
        <div class="nav-cta">
          <a class="btn btn-ghost btn-sm" routerLink="/contact">Sign in</a>
          <a class="btn btn-primary btn-sm" routerLink="/courses">Enrol now</a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .nav-links a.active { color: var(--primary); }
  `],
})
export class SiteHeaderComponent {
  menuLinks = MENU_LINKS;
}
