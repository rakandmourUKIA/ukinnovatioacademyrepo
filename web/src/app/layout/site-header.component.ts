import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <a routerLink="/" class="brand">Rakan Training</a>
        <nav aria-label="Primary navigation">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
          <a routerLink="/courses" routerLinkActive="active">Courses</a>
          <a routerLink="/contact" routerLinkActive="active">Contact</a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .site-header {
      border-bottom: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.94);
      position: sticky;
      top: 0;
      z-index: 5;
    }

    .header-inner {
      align-items: center;
      display: flex;
      justify-content: space-between;
      min-height: 68px;
    }

    .brand {
      font-size: 1.1rem;
      font-weight: 800;
    }

    nav {
      display: flex;
      gap: 18px;
    }

    nav a {
      color: var(--muted);
      font-weight: 700;
    }

    nav a.active,
    nav a:hover {
      color: var(--brand);
    }
  `]
})
export class SiteHeaderComponent {}
