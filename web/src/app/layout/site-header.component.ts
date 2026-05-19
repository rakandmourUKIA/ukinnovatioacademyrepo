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
          <span>Official Cisco Networking Academy Partner</span>
          <span>Established 2011 · Oxford, United Kingdom</span>
          <span>Executive education · Advisory · Transformation</span>
          <span>Excellence Without Borders</span>
          <span>Jointly recognised Cisco + UKIA certifications</span>
          <span>Official Cisco Networking Academy Partner</span>
          <span>Established 2011 · Oxford, United Kingdom</span>
          <span>Executive education · Advisory · Transformation</span>
          <span>Excellence Without Borders</span>
          <span>Jointly recognised Cisco + UKIA certifications</span>
        </div>
        <div class="topstrip-region">
          <span class="pick">🇬🇧 Oxford, UK</span>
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
          <a class="btn btn-ghost btn-sm" routerLink="/about">About UKIA</a>
          <a class="btn btn-primary btn-sm" routerLink="/contact">Engage with us</a>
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
