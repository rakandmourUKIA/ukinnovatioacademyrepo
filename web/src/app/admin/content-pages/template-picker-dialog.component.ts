import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { PAGE_TEMPLATES, PageTemplate } from '../../blocks/templates';
import { getBlockDefinition } from '../../blocks/block-types';

export interface TemplatePickerResult {
  template: PageTemplate;
  title: string;
}

@Component({
  selector: 'app-template-picker-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>New page</h2>
    <mat-dialog-content>
      <p class="lead">Pick a template to start from. You can change everything afterwards — these are just sensible starting blocks.</p>

      <mat-form-field appearance="outline" class="title-field">
        <mat-label>Page title</mat-label>
        <input matInput [(ngModel)]="title" placeholder="e.g. Apprenticeships" autocomplete="off" />
        <mat-hint>You can rename it later. The URL slug will be auto-generated from this.</mat-hint>
      </mat-form-field>

      <div class="grid">
        @for (t of templates; track t.key) {
          <button class="tpl" type="button" [class.selected]="selected() === t.key" (click)="selected.set(t.key)">
            <div class="tpl-head">
              <mat-icon class="tpl-icon">{{ t.icon }}</mat-icon>
              <div class="tpl-titles">
                <span class="tpl-label">{{ t.label }}</span>
                <span class="tpl-desc">{{ t.description }}</span>
              </div>
            </div>
            @if (t.preview.length) {
              <div class="tpl-preview">
                @for (k of t.preview; track $index; let i = $index) {
                  <span class="chip" [title]="blockLabel(k)">
                    <mat-icon>{{ blockIcon(k) }}</mat-icon>
                    {{ blockLabel(k) }}
                  </span>
                }
              </div>
            } @else {
              <div class="tpl-preview empty"><span class="chip">No blocks — start blank</span></div>
            }
          </button>
        }
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="ref.close()">Cancel</button>
      <button mat-flat-button color="primary" type="button" (click)="confirm()" [disabled]="!title.trim() || !selected()">
        Create page
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    :host { display: block; }
    mat-dialog-content { min-width: 640px; max-width: 880px; max-height: 75vh; }
    @media (max-width: 700px) { mat-dialog-content { min-width: 0; } }
    .lead { color: var(--ink-3); margin: 0 0 18px; font-size: 13.5px; line-height: 1.55; }
    .title-field { width: 100%; margin-bottom: 18px; }

    .grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    @media (max-width: 700px) { .grid { grid-template-columns: 1fr; } }

    .tpl {
      text-align: left;
      background: white;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 16px 18px;
      cursor: pointer;
      transition: border-color 0.12s, background 0.12s, box-shadow 0.12s;
      display: grid; gap: 12px;
      font: inherit;
    }
    .tpl:hover { border-color: var(--primary); background: color-mix(in oklab, var(--primary) 4%, white); }
    .tpl.selected {
      border-color: var(--primary);
      background: color-mix(in oklab, var(--primary) 8%, white);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
    }
    .tpl-head { display: flex; gap: 12px; align-items: flex-start; }
    .tpl-icon {
      color: var(--primary);
      background: color-mix(in oklab, var(--primary) 10%, white);
      border-radius: 9px; padding: 8px;
      font-size: 20px; width: 20px; height: 20px;
      box-sizing: content-box;
      flex-shrink: 0;
    }
    .tpl-titles { display: grid; gap: 2px; min-width: 0; }
    .tpl-label { font-weight: 500; color: var(--ink); font-size: 14.5px; }
    .tpl-desc { color: var(--ink-3); font-size: 12.5px; line-height: 1.5; }

    .tpl-preview { display: flex; gap: 6px; flex-wrap: wrap; }
    .tpl-preview.empty { font-size: 11.5px; color: var(--ink-3); }
    .chip {
      display: inline-flex; align-items: center; gap: 4px;
      background: var(--bg-2);
      border: 1px solid var(--line);
      padding: 3px 8px 3px 6px;
      border-radius: 999px;
      font-family: var(--f-mono);
      font-size: 10.5px;
      letter-spacing: 0.04em;
      color: var(--ink-2);
    }
    .chip mat-icon { font-size: 12px; width: 12px; height: 12px; color: var(--primary); }
  `],
})
export class TemplatePickerDialogComponent {
  ref = inject(MatDialogRef<TemplatePickerDialogComponent, TemplatePickerResult | undefined>);

  templates = PAGE_TEMPLATES;
  selected = signal<string>('content'); // sensible default
  title = '';

  blockIcon(kind: string): string { return getBlockDefinition(kind as any)?.icon ?? 'crop_landscape'; }
  blockLabel(kind: string): string { return getBlockDefinition(kind as any)?.label ?? kind; }

  confirm() {
    const t = this.templates.find((x) => x.key === this.selected());
    const title = this.title.trim();
    if (!t || !title) return;
    this.ref.close({ template: t, title });
  }
}
