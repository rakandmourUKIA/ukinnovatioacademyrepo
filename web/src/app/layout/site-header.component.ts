import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <a routerLink="/" class="brand" aria-label="UK Innovation Academy home">
          <img src="/uk-innovation-academy-logo.jpeg" alt="" width="40" height="40">
          <span>UK Innovation Academy</span>
        </a>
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
      align-items: center;
      display: inline-flex;
      gap: 10px;
      font-size: 1.1rem;
      font-weight: 800;
    }

    .brand img {
      aspect-ratio: 1;
      border-radius: 50%;
      display: block;
      height: 40px;
      object-fit: cover;
      width: 40px;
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

    @media (max-width: 640px) {
      .header-inner {
        align-items: flex-start;
        flex-direction: column;
        gap: 14px;
        padding: 14px 0;
      }

      nav {
        width: 100%;
      }
    }
  `]
})
export class SiteHeaderComponent {}
