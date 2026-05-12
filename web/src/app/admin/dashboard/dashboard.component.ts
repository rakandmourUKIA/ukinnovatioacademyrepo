import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AdminCoursesService, AdminCourse } from '../courses/admin-courses.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Dashboard</h1>
        <p>Quick view of catalogue activity.</p>
      </div>
      <a mat-flat-button color="primary" routerLink="/admin/courses">
        <mat-icon>school</mat-icon>
        Manage courses
      </a>
    </header>

    <section class="stat-grid">
      <mat-card class="stat-card">
        <mat-icon class="stat-icon">school</mat-icon>
        <div class="stat-num">{{ loading() ? '—' : totalCourses() }}</div>
        <div class="stat-label">Total courses</div>
      </mat-card>
      <mat-card class="stat-card">
        <mat-icon class="stat-icon">star</mat-icon>
        <div class="stat-num">{{ loading() ? '—' : featuredCourses() }}</div>
        <div class="stat-label">Featured courses</div>
      </mat-card>
      <mat-card class="stat-card">
        <mat-icon class="stat-icon">payments</mat-icon>
        <div class="stat-num">{{ loading() ? '—' : (avgPrice() | currency:'GBP':'symbol':'1.0-0') }}</div>
        <div class="stat-label">Average price</div>
      </mat-card>
    </section>

    <section class="recent">
      <div class="recent-head">
        <h2>Recently added</h2>
        <a routerLink="/admin/courses" class="link">View all →</a>
      </div>

      @if (loading()) {
        <div class="center"><mat-spinner diameter="24"></mat-spinner></div>
      } @else if (recent().length === 0) {
        <mat-card class="empty">
          <mat-icon>inbox</mat-icon>
          <p>No courses yet. Create your first course to see it here.</p>
          <a mat-flat-button color="primary" routerLink="/admin/courses">Create course</a>
        </mat-card>
      } @else {
        <div class="recent-list">
          @for (c of recent(); track c.id) {
            <mat-card class="recent-card">
              <div class="meta">
                <span class="pill">{{ c.category }}</span>
                @if (c.isFeatured) { <span class="pill pill-featured">Featured</span> }
              </div>
              <h3>{{ c.title }}</h3>
              <p class="summary">{{ c.summary }}</p>
              <div class="footer">
                <span class="price">{{ c.price | currency:'GBP':'symbol':'1.0-0' }}</span>
                <span class="duration">{{ c.durationHours }} h</span>
              </div>
            </mat-card>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .page-head {
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px;
      margin-bottom: 32px;
    }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; }
    button mat-icon { margin-right: 4px; }
    .stat-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;
      margin-bottom: 40px;
    }
    .stat-card {
      padding: 22px 24px; border-radius: 14px !important;
      box-shadow: 0 1px 3px rgba(15, 25, 60, 0.05) !important;
      border: 1px solid var(--line);
    }
    .stat-icon {
      width: 40px; height: 40px; font-size: 24px;
      background: color-mix(in oklab, var(--primary) 10%, white);
      color: var(--primary);
      border-radius: 10px;
      display: grid; place-items: center;
      margin-bottom: 12px;
    }
    .stat-num { font-family: var(--f-display); font-size: 30px; font-weight: 500; letter-spacing: -0.02em; line-height: 1; }
    .stat-label { color: var(--ink-3); font-size: 13px; margin-top: 6px; }
    .recent-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 18px; }
    .recent-head h2 { font-family: var(--f-display); font-size: 22px; font-weight: 500; letter-spacing: -0.015em; margin: 0; }
    .link { color: var(--primary); font-size: 13px; font-weight: 500; }
    .center { display: grid; place-items: center; padding: 32px; }
    .empty { padding: 40px; text-align: center; border-radius: 14px !important; box-shadow: none !important; border: 1px dashed var(--line); }
    .empty mat-icon { font-size: 40px; width: 40px; height: 40px; color: var(--ink-3); margin-bottom: 8px; }
    .empty p { color: var(--ink-3); margin: 0 0 16px; }
    .recent-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .recent-card { padding: 20px 22px; border-radius: 12px !important; box-shadow: 0 1px 3px rgba(15, 25, 60, 0.05) !important; display: grid; gap: 8px; border: 1px solid var(--line); }
    .meta { display: flex; gap: 6px; flex-wrap: wrap; }
    .pill { font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; background: var(--bg-2); color: var(--ink-2); padding: 3px 8px; border-radius: 999px; }
    .pill-featured { background: color-mix(in oklab, var(--gold) 22%, white); color: var(--gold-deep); }
    h3 { font-family: var(--f-display); font-size: 16px; font-weight: 500; letter-spacing: -0.01em; margin: 0; line-height: 1.3; }
    .summary { color: var(--ink-3); font-size: 13px; line-height: 1.5; margin: 0; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
    .footer { display: flex; justify-content: space-between; align-items: baseline; margin-top: 4px; padding-top: 10px; border-top: 1px solid var(--line-2); font-size: 13px; }
    .price { font-family: var(--f-display); font-size: 18px; font-weight: 500; letter-spacing: -0.015em; }
    .duration { font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.06em; text-transform: uppercase; }
  `],
})
export class AdminDashboardComponent implements OnInit {
  private api = inject(AdminCoursesService);

  loading = signal(true);
  courses = signal<AdminCourse[]>([]);

  totalCourses = () => this.courses().length;
  featuredCourses = () => this.courses().filter((c) => c.isFeatured).length;
  avgPrice = () => {
    const list = this.courses();
    if (!list.length) return 0;
    const sum = list.reduce((a, c) => a + Number(c.price || 0), 0);
    return sum / list.length;
  };
  recent = () => this.courses().slice(0, 6);

  ngOnInit() {
    this.api.list().subscribe({
      next: (data) => {
        this.courses.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
