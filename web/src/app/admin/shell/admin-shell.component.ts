import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

import { AuthService } from '../../core/auth/auth.service';

interface NavItem { path: string; label: string; icon: string; }

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatMenuModule,
    MatDividerModule,
  ],
  template: `
    <mat-sidenav-container class="container">
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="brand">
          <img src="assets/uia-mark.png" alt="UIA" />
          <div class="brand-text">
            <span class="brand-name">UK Innovation</span>
            <span class="brand-sub">Admin</span>
          </div>
        </div>

        <nav class="nav-group">
          @for (item of nav; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.path === '/admin' }"
              class="nav-item"
            >
              <mat-icon>{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="sidenav-foot">
          <a routerLink="/" class="nav-item subtle">
            <mat-icon>open_in_new</mat-icon>
            <span>View public site</span>
          </a>
        </div>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="topbar">
          <span class="spacer"></span>
          <button mat-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
            <span class="user-email">{{ auth.email() || 'Admin' }}</span>
            <mat-icon>expand_more</mat-icon>
          </button>
          <mat-menu #userMenu="matMenu">
            <button mat-menu-item disabled>
              <mat-icon>badge</mat-icon>
              <span>{{ auth.role() || 'Admin' }}</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              <span>Sign out</span>
            </button>
          </mat-menu>
        </mat-toolbar>

        <main class="content">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    :host { display: block; height: 100vh; }
    .container { height: 100vh; background: var(--bg); }
    .sidenav {
      width: 264px;
      background: white;
      border-right: 1px solid var(--line) !important;
      padding: 0 12px;
      display: flex; flex-direction: column;
    }
    .brand {
      display: flex; align-items: center; gap: 12px;
      padding: 22px 8px 22px;
      border-bottom: 1px solid var(--line-2);
      margin-bottom: 16px;
    }
    .brand img { width: 40px; height: 40px; border-radius: 9px; object-fit: cover; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.1; }
    .brand-name { font-family: var(--f-display); font-weight: 500; font-size: 14px; letter-spacing: -0.01em; color: var(--ink); }
    .brand-sub { font-size: 10px; color: var(--ink-3); margin-top: 4px; letter-spacing: 0.14em; text-transform: uppercase; font-family: var(--f-mono); }
    .nav-group { display: flex; flex-direction: column; gap: 2px; flex: 1; }
    .sidenav-foot { padding-bottom: 16px; border-top: 1px solid var(--line-2); padding-top: 12px; margin-top: 12px; }
    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 12px;
      border-radius: 9px;
      color: var(--ink-2);
      font-size: 14px;
      font-weight: 500;
      text-decoration: none;
      transition: background 0.12s, color 0.12s;
    }
    .nav-item:hover { background: var(--bg-2); color: var(--ink); }
    .nav-item.active { background: color-mix(in oklab, var(--primary) 10%, white); color: var(--primary); }
    .nav-item.active mat-icon { color: var(--primary); }
    .nav-item mat-icon { font-size: 20px; width: 20px; height: 20px; color: var(--ink-3); }
    .nav-item.subtle { color: var(--ink-3); font-size: 13px; }
    .topbar {
      background: white !important;
      border-bottom: 1px solid var(--line);
      box-shadow: none !important;
      height: 64px;
      padding: 0 32px;
    }
    .spacer { flex: 1; }
    .user-email { font-size: 14px; margin: 0 8px; color: var(--ink-2); }
    .content {
      padding: 32px;
      max-width: 1280px;
      margin: 0 auto;
    }
  `],
})
export class AdminShellComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  nav: NavItem[] = [
    { path: '/admin', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin/categories', label: 'Categories', icon: 'category' },
    { path: '/admin/courses', label: 'Courses', icon: 'school' },
    { path: '/admin/course-enquiries', label: 'Course enquiries', icon: 'forum' },
    { path: '/admin/enrollments', label: 'Enrolments', icon: 'how_to_reg' },
    { path: '/admin/people', label: 'Our People', icon: 'groups' },
    { path: '/admin/pages', label: 'Pages (legacy)', icon: 'web' },
    { path: '/admin/content-pages', label: 'Site pages', icon: 'auto_stories' },
    { path: '/admin/navigation', label: 'Menus', icon: 'menu' },
    { path: '/admin/ticker', label: 'Top strip', icon: 'campaign' },
    { path: '/admin/submissions', label: 'Contact form', icon: 'mail' },
    { path: '/admin/help', label: 'Help & Learn', icon: 'help_outline' },
  ];

  logout() {
    this.auth.logout();
    this.router.navigate(['/admin/login']);
  }
}
