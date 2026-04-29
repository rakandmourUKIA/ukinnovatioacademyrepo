import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

import { ApiService } from '../core/api.service';
import { ENTITIES } from '../core/entity-configs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatIconModule],
  template: `
    <header class="page-head">
      <h1>Dashboard</h1>
      <p>Manage every part of the public site from here.</p>
    </header>

    <div class="grid">
      @for (e of entities; track e.key) {
        <a [routerLink]="['/', e.key]" class="stat-card">
          <span class="material-symbols-outlined icon">{{ e.icon }}</span>
          <div class="stat-num">{{ counts()[e.key] ?? '—' }}</div>
          <div class="stat-label">{{ e.label }}</div>
        </a>
      }
      <a [routerLink]="['/submissions']" class="stat-card">
        <span class="material-symbols-outlined icon">inbox</span>
        <div class="stat-num">{{ counts()['submissions'] ?? '—' }}</div>
        <div class="stat-label">Submissions</div>
      </a>
    </div>
  `,
  styles: [`
    .page-head { margin-bottom: 32px; }
    .page-head h1 { font-size: 28px; margin-bottom: 6px; }
    .page-head p { color: var(--ink-3); margin: 0; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
    }
    .stat-card {
      background: white;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 24px;
      display: flex; flex-direction: column; gap: 6px;
      color: var(--ink);
      transition: all 0.15s ease;
    }
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
      border-color: var(--primary);
      color: var(--ink);
    }
    .icon {
      width: 40px; height: 40px;
      background: var(--primary-soft);
      color: var(--primary);
      border-radius: 10px;
      display: grid; place-items: center;
      font-size: 22px;
      margin-bottom: 8px;
    }
    .stat-num {
      font-family: 'Schibsted Grotesk', sans-serif;
      font-size: 32px;
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1;
    }
    .stat-label { color: var(--ink-3); font-size: 13px; }
  `],
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);

  entities = Object.values(ENTITIES);
  counts = signal<Record<string, number>>({});

  async ngOnInit() {
    const out: Record<string, number> = {};
    await Promise.all(
      this.entities.map(async (e) => {
        try {
          const items = await this.api.toPromise(this.api.list<any>(e.key));
          out[e.key] = items.length;
        } catch {
          out[e.key] = 0;
        }
      }),
    );
    try {
      const subs = await this.api.toPromise(this.api.submissions());
      out['submissions'] = subs.length;
    } catch {
      out['submissions'] = 0;
    }
    this.counts.set(out);
  }
}
