import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminPagesService } from './admin-pages.service';
import { getPageDef, PageField } from './page-fields';
import { PageContentService } from '../../core/services/page-content.service';

const PAGE_TO_PATH: Record<string, string> = {
  home: '/',
  about: '/about',
  contact: '/contact',
  certificates: '/certificates',
  services: '/services',
  sectors: '/sectors',
  partner: '/partner',
  presence: '/presence',
  consultancy: '/consultancy',
  faq: '/faq',
  footer: '/',
};

@Component({
  selector: 'app-page-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, MatProgressBarModule, MatSnackBarModule],
  template: `
    <a routerLink="/admin/pages" class="back">
      <mat-icon>arrow_back</mat-icon> All pages
    </a>

    <header class="page-head">
      <div>
        <h1>{{ def()?.label }}</h1>
        <p>{{ def()?.description }}</p>
      </div>
      <div class="head-actions">
        <button mat-stroked-button (click)="resetToDefaults()" [disabled]="loading() || saving()">
          <mat-icon>undo</mat-icon> Reset to defaults
        </button>
        <button mat-stroked-button color="accent" (click)="preview()" [disabled]="loading() || saving()">
          <mat-icon>visibility</mat-icon> Preview
        </button>
        <button mat-flat-button color="primary" (click)="save()" [disabled]="loading() || saving()">
          <mat-icon>save</mat-icon> {{ saving() ? 'Saving…' : 'Save changes' }}
        </button>
      </div>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (def(); as d) {
      <div class="form">
        @for (section of sections(); track section) {
          <section class="sect">
            <h2>{{ section }}</h2>
            <div class="grid">
              @for (f of fieldsBySection()[section]; track f.key) {
                <label class="field" [class.full]="f.type === 'textarea'">
                  <span class="lbl">{{ f.label }}</span>
                  @if (f.type === 'textarea') {
                    <textarea [(ngModel)]="values[f.key]" [rows]="f.rows || 4"></textarea>
                  } @else {
                    <input type="text" [(ngModel)]="values[f.key]" />
                  }
                  @if (f.hint) { <span class="hint">{{ f.hint }}</span> }
                </label>
              }
            </div>
          </section>
        }
      </div>
    }
  `,
  styles: [`
    .back { display: inline-flex; align-items: center; gap: 6px; color: var(--ink-3); font-size: 13px; margin-bottom: 16px; }
    .back mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .back:hover { color: var(--primary); }
    .page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; max-width: 60ch; }
    .head-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    button mat-icon { margin-right: 4px; font-size: 18px; }
    .form { display: grid; gap: 28px; margin-top: 16px; }
    .sect {
      background: white; border: 1px solid var(--line);
      border-radius: 14px; padding: 24px 26px;
    }
    .sect h2 {
      font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--gold-deep);
      margin: 0 0 18px;
    }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 22px; }
    @media (max-width: 700px) { .grid { grid-template-columns: 1fr; } }
    .field { display: grid; gap: 6px; }
    .field.full { grid-column: 1 / -1; }
    .lbl { font-size: 13px; color: var(--ink-2); font-weight: 500; }
    .field input, .field textarea {
      background: var(--bg); border: 1px solid var(--line); border-radius: 9px;
      padding: 10px 12px; font: inherit; font-size: 14px; color: var(--ink);
      outline: none; transition: border-color 0.12s, box-shadow 0.12s;
    }
    .field textarea { resize: vertical; line-height: 1.5; font-family: var(--f-body); }
    .field input:focus, .field textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
    }
    .hint { font-size: 12px; color: var(--ink-3); }
  `],
})
export class PageEditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(AdminPagesService);
  private snack = inject(MatSnackBar);

  key = signal('');
  loading = signal(true);
  saving = signal(false);
  def = computed(() => getPageDef(this.key()));
  values: Record<string, string> = {};

  sections = computed(() => {
    const d = this.def();
    if (!d) return [];
    const seen = new Set<string>();
    const order: string[] = [];
    for (const f of d.fields) {
      const s = f.section || 'General';
      if (!seen.has(s)) { seen.add(s); order.push(s); }
    }
    return order;
  });

  fieldsBySection = computed(() => {
    const d = this.def();
    const out: Record<string, PageField[]> = {};
    if (!d) return out;
    for (const f of d.fields) {
      const s = f.section || 'General';
      (out[s] ||= []).push(f);
    }
    return out;
  });

  ngOnInit() {
    this.route.paramMap.subscribe((p) => {
      const k = p.get('key') || '';
      this.key.set(k);
      this.load();
    });
  }

  private load() {
    const d = this.def();
    if (!d) { this.loading.set(false); return; }
    this.loading.set(true);
    this.api.get(this.key()).subscribe({
      next: (saved) => {
        // start from defaults, override with anything saved
        this.values = { ...d.defaults, ...saved };
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.values = { ...d.defaults };
        this.snack.open('Load failed, showing defaults: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }

  save() {
    if (this.saving()) return;
    this.saving.set(true);
    this.api.save(this.key(), this.values).subscribe({
      next: () => {
        this.saving.set(false);
        PageContentService.clearPreview(this.key());
        this.snack.open('Saved — refresh the public page to see changes.', 'Dismiss', { duration: 3000 });
      },
      error: (err) => { this.saving.set(false); this.snack.open('Save failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 5000 }); },
    });
  }

  resetToDefaults() {
    const d = this.def();
    if (!d) return;
    this.values = { ...d.defaults };
    this.snack.open('Reverted to defaults — click Save to publish.', 'Dismiss', { duration: 3000 });
  }

  preview() {
    const key = this.key();
    PageContentService.stashPreview(key, this.values);
    const path = PAGE_TO_PATH[key] ?? '/';
    const url = `${window.location.origin}${path}?preview=1`;
    window.open(url, '_blank', 'noopener');
    this.snack.open('Preview opened in a new tab — your edits are NOT saved yet.', 'Dismiss', { duration: 3500 });
  }
}
