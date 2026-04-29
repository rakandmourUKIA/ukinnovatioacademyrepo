import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

import { AuthService } from '../core/auth.service';
import { ENTITIES, CONTENT_KEYS } from '../core/entity-configs';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatButtonModule,
    MatSidenavModule,
    MatToolbarModule,
    MatMenuModule,
    MatDividerModule,
  ],
  template: `
    <mat-sidenav-container class="container">
      <mat-sidenav mode="side" opened class="sidenav">
        <a class="brand" routerLink="/dashboard">
          <span class="brand-mark">UIA</span>
          <span class="brand-text">
            <span class="brand-name">UK Innovation</span>
            <span class="brand-sub">Admin</span>
          </span>
        </a>

        <nav class="nav-group">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="material-symbols-outlined">dashboard</span>
            <span>Dashboard</span>
          </a>
        </nav>

        <div class="nav-section">Content</div>
        <nav class="nav-group">
          @for (e of entityList; track e.key) {
            <a [routerLink]="['/', e.key]" routerLinkActive="active" class="nav-item">
              <span class="material-symbols-outlined">{{ e.icon }}</span>
              <span>{{ e.label }}</span>
            </a>
          }
        </nav>

        <div class="nav-section">Pages</div>
        <nav class="nav-group">
          @for (c of contentKeys; track c.key) {
            <a [routerLink]="['/content', c.key]" routerLinkActive="active" class="nav-item">
              <span class="material-symbols-outlined">{{ c.icon }}</span>
              <span>{{ c.label }}</span>
            </a>
          }
        </nav>

        <div class="nav-section">Inbox</div>
        <nav class="nav-group">
          <a routerLink="/submissions" routerLinkActive="active" class="nav-item">
            <span class="material-symbols-outlined">inbox</span>
            <span>Submissions</span>
          </a>
        </nav>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="topbar">
          <span class="spacer"></span>
          <button mat-button [matMenuTriggerFor]="userMenu">
            <span class="material-symbols-outlined">account_circle</span>
            <span class="user-email">{{ auth.email() }}</span>
            <span class="material-symbols-outlined">expand_more</span>
          </button>
          <mat-menu #userMenu="matMenu">
            <button mat-menu-item (click)="logout()">
              <span class="material-symbols-outlined">logout</span>
              <span style="margin-left: 8px;">Sign out</span>
            </button>
          </mat-menu>
        </mat-toolbar>

        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    :host { display: block; height: 100vh; }
    .container { height: 100vh; background: var(--bg); }
    .sidenav {
      width: 260px;
      background: white;
      border-right: 1px solid var(--line) !important;
      padding: 0 12px;
      overflow-y: auto;
    }
    .brand {
      display: flex; align-items: center; gap: 12px;
      padding: 22px 8px 18px;
      color: var(--ink);
    }
    .brand:hover { color: var(--ink); }
    .brand-mark {
      width: 36px; height: 36px;
      border-radius: 8px;
      background: var(--ink);
      color: white;
      display: grid; place-items: center;
      font-family: 'Schibsted Grotesk', sans-serif;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-size: 12px;
    }
    .brand-text { display: flex; flex-direction: column; line-height: 1.1; }
    .brand-name { font-family: 'Schibsted Grotesk', sans-serif; font-weight: 600; font-size: 13px; }
    .brand-sub { font-size: 11px; color: var(--ink-3); margin-top: 2px; letter-spacing: 0.04em; text-transform: uppercase; }
    .nav-section {
      font-size: 10px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--ink-3);
      padding: 18px 12px 6px;
      font-weight: 600;
    }
    .nav-group { display: flex; flex-direction: column; gap: 2px; }
    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      color: var(--ink-2);
      font-size: 14px;
      font-weight: 500;
      transition: all 0.12s ease;
    }
    .nav-item:hover {
      background: var(--bg);
      color: var(--ink);
    }
    .nav-item.active {
      background: var(--primary-soft);
      color: var(--primary);
    }
    .nav-item .material-symbols-outlined { font-size: 20px; }
    .topbar {
      background: white !important;
      border-bottom: 1px solid var(--line);
      box-shadow: none !important;
      height: 64px;
      padding: 0 32px;
    }
    .user-email { font-size: 14px; margin: 0 6px; color: var(--ink-2); }
    .content {
      padding: 32px;
      max-width: 1280px;
      margin: 0 auto;
    }
  `],
})
export class ShellComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  entityList = Object.values(ENTITIES);
  contentKeys = CONTENT_KEYS;

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
