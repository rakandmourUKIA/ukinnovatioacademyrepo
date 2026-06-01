import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { PAGE_DEFS } from './page-fields';

@Component({
  selector: 'app-pages-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <header class="page-head">
      <h1>Pages</h1>
      <p>Edit the text on each public page. Changes save to the API and appear on the live site immediately.</p>
    </header>

    <div class="grid">
      <a *ngFor="let p of pages" class="card" [routerLink]="['/admin/pages', p.key]">
        <mat-icon class="ico">{{ p.icon }}</mat-icon>
        <div class="meta">
          <div class="name">{{ p.label }}</div>
          <div class="desc">{{ p.description }}</div>
          <div class="key">{{ p.fields.length }} editable fields</div>
        </div>
        <mat-icon class="chev">chevron_right</mat-icon>
      </a>
    </div>
  `,
  styles: [`
    .page-head { margin-bottom: 24px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; max-width: 60ch; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 14px; }
    .card {
      background: white; border: 1px solid var(--line); border-radius: 14px;
      padding: 18px 20px; display: flex; align-items: center; gap: 16px;
      color: var(--ink); text-decoration: none;
      transition: border-color 0.15s, transform 0.12s;
    }
    .card:hover { border-color: var(--primary); transform: translateY(-1px); }
    .ico {
      width: 44px; height: 44px; border-radius: 11px;
      background: color-mix(in oklab, var(--primary) 12%, white);
      color: var(--primary);
      display: grid; place-items: center; flex-shrink: 0;
    }
    .meta { flex: 1; min-width: 0; }
    .name { font-family: var(--f-display); font-weight: 600; font-size: 16px; letter-spacing: -0.01em; }
    .desc { color: var(--ink-3); font-size: 13px; margin: 4px 0 6px; line-height: 1.45; }
    .key { font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .chev { color: var(--ink-3); }
  `],
})
export class PagesListComponent {
  pages = PAGE_DEFS;
}
