import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { CONTENT_KEYS } from '../core/entity-configs';

@Component({
  selector: 'app-content-list',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  template: `
    <header class="page-head">
      <h1>Site content</h1>
      <p>Edit the wording, headlines, lists and links used across the public site.</p>
    </header>

    <div class="grid">
      @for (c of keys; track c.key) {
        <a [routerLink]="['/content', c.key]" class="content-card">
          <span class="material-symbols-outlined">{{ c.icon }}</span>
          <div class="meta">
            <div class="name">{{ c.label }}</div>
            <div class="key">{{ c.key }}</div>
          </div>
          <span class="material-symbols-outlined chev">chevron_right</span>
        </a>
      }
    </div>
  `,
  styles: [`
    .page-head { margin-bottom: 32px; }
    .page-head h1 { font-size: 28px; margin-bottom: 6px; }
    .page-head p { color: var(--ink-3); margin: 0; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 12px;
    }
    .content-card {
      background: white;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 16px 18px;
      display: flex; align-items: center; gap: 14px;
      color: var(--ink);
      transition: all 0.15s ease;
    }
    .content-card:hover {
      border-color: var(--primary);
      box-shadow: var(--shadow-sm);
      color: var(--ink);
    }
    .content-card > .material-symbols-outlined {
      width: 40px; height: 40px;
      background: var(--primary-soft);
      color: var(--primary);
      border-radius: 9px;
      display: grid; place-items: center;
      flex-shrink: 0;
    }
    .meta { flex: 1; min-width: 0; }
    .name { font-weight: 600; font-size: 15px; }
    .key { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--ink-3); }
    .chev { color: var(--ink-3); }
  `],
})
export class ContentListComponent {
  keys = CONTENT_KEYS;
}
