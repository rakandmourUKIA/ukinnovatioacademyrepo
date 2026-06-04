import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';

import { ContentPagesService, ContentPageDto } from '../../core/services/content-pages.service';
import {
  AnyBlock,
  BLOCK_DEFINITIONS,
  BlockKind,
  getBlockDefinition,
  newBlockId,
  parseBlocks,
  serializeBlocks,
} from '../../blocks/block-types';
import { BlockEditorComponent } from './block-editor.component';
import { LivePreviewComponent } from './live-preview.component';

@Component({
  selector: 'app-content-page-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatMenuModule,
    MatSlideToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    BlockEditorComponent,
    LivePreviewComponent,
  ],
  template: `
    <a routerLink="/admin/content-pages" class="back">
      <mat-icon>arrow_back</mat-icon> All pages
    </a>

    <header class="page-head">
      <div class="head-left">
        <input class="title-input" [(ngModel)]="title" placeholder="Page title" (ngModelChange)="markDirty()" />
        <div class="meta">
          <span class="meta-label">URL</span>
          <span class="meta-prefix">/p/</span>
          <input class="slug-input" [(ngModel)]="slug" (ngModelChange)="markDirty()" placeholder="page-slug" />
          <mat-slide-toggle class="pub-toggle" [(ngModel)]="published" (ngModelChange)="markDirty()">
            {{ published ? 'Published' : 'Draft' }}
          </mat-slide-toggle>
        </div>
      </div>
      <div class="head-actions">
        <button mat-stroked-button type="button" (click)="togglePreview()" [matTooltip]="previewVisible() ? 'Hide preview' : 'Show preview'">
          <mat-icon>{{ previewVisible() ? 'view_sidebar' : 'preview' }}</mat-icon>
          {{ previewVisible() ? 'Hide preview' : 'Show preview' }}
        </button>
        @if (page() && published) {
          <a mat-stroked-button [href]="'/p/' + slug" target="_blank" rel="noopener">
            <mat-icon>open_in_new</mat-icon> View live
          </a>
        }
        <button mat-flat-button color="primary" (click)="save()" [disabled]="loading() || saving() || !dirty()">
          <mat-icon>save</mat-icon> {{ saving() ? 'Saving…' : (dirty() ? 'Save changes' : 'Saved') }}
        </button>
      </div>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <div class="split" [class.split-single]="!previewVisible()">

      <!-- ───────── LEFT: editor ───────── -->
      <div class="split-left">

        <!-- SEO panel (collapsed by default) -->
        <mat-expansion-panel class="seo-panel">
          <mat-expansion-panel-header>
            <mat-panel-title>SEO &amp; metadata</mat-panel-title>
          </mat-expansion-panel-header>
          <div class="seo-grid">
            <mat-form-field appearance="outline" class="full">
              <mat-label>SEO title</mat-label>
              <input matInput [(ngModel)]="seoTitle" (ngModelChange)="markDirty()" />
              <mat-hint>Used in the browser tab and search results. Defaults to page title.</mat-hint>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full">
              <mat-label>SEO description</mat-label>
              <textarea matInput rows="2" [(ngModel)]="seoDescription" (ngModelChange)="markDirty()"></textarea>
              <mat-hint>The short blurb shown under the title in Google.</mat-hint>
            </mat-form-field>
          </div>
        </mat-expansion-panel>

        <!-- Blocks list -->
        <section class="blocks">
          @if (blocks().length === 0) {
            <div class="empty">
              <mat-icon>add_box</mat-icon>
              <p>No blocks yet. Click <b>Add block</b> below to build this page.</p>
            </div>
          }

          @for (b of blocks(); track b.id; let i = $index) {
            <div class="block">
              <div class="block-head">
                <mat-icon class="block-icon">{{ iconFor(b.type) }}</mat-icon>
                <div class="block-meta">
                  <div class="block-label">{{ labelFor(b.type) }}</div>
                  <div class="block-sub">Block {{ i + 1 }} of {{ blocks().length }}</div>
                </div>
                <span class="spacer"></span>
                <button mat-icon-button (click)="moveBlock(i, -1)" [disabled]="i === 0" matTooltip="Move up">
                  <mat-icon>arrow_upward</mat-icon>
                </button>
                <button mat-icon-button (click)="moveBlock(i, 1)" [disabled]="i === blocks().length - 1" matTooltip="Move down">
                  <mat-icon>arrow_downward</mat-icon>
                </button>
                <button mat-icon-button (click)="duplicateBlock(i)" matTooltip="Duplicate">
                  <mat-icon>content_copy</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="deleteBlock(i)" matTooltip="Delete">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
              <div class="block-body">
                <app-block-editor [block]="b" (contentChange)="onBlockChange()"></app-block-editor>
              </div>
            </div>
          }

          <div class="add-bar">
            <button mat-flat-button color="primary" [matMenuTriggerFor]="paletteMenu">
              <mat-icon>add</mat-icon> Add block
            </button>
            <mat-menu #paletteMenu="matMenu" class="palette">
              @for (def of palette; track def.kind) {
                <button mat-menu-item (click)="addBlock(def.kind)">
                  <mat-icon>{{ def.icon }}</mat-icon>
                  <span>
                    <b>{{ def.label }}</b>
                    <span class="palette-sub">{{ def.description }}</span>
                  </span>
                </button>
              }
            </mat-menu>
          </div>
        </section>
      </div>

      <!-- ───────── RIGHT: live preview (sticky) ───────── -->
      @if (previewVisible()) {
        <aside class="split-right">
          <app-live-preview [blocks]="blocks()" />
        </aside>
      }
    </div>
  `,
  styles: [`
    .back { display: inline-flex; align-items: center; gap: 6px; color: var(--ink-3); font-size: 13px; margin-bottom: 16px; }
    .back mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .back:hover { color: var(--primary); }

    .page-head {
      display: grid; grid-template-columns: 1fr auto;
      gap: 16px; align-items: center; margin-bottom: 16px;
    }
    .head-left { display: grid; gap: 8px; }
    .title-input {
      font: inherit; font-family: var(--f-display); font-size: 28px; font-weight: 500;
      letter-spacing: -0.02em; background: transparent; border: 1px dashed transparent;
      border-radius: 8px; padding: 4px 8px; margin-left: -8px;
      color: var(--ink); outline: none;
    }
    .title-input:hover, .title-input:focus { border-color: var(--line); background: white; }
    .meta { display: inline-flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .meta-label { font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-3); }
    .meta-prefix { color: var(--ink-3); font-family: var(--f-mono); font-size: 12.5px; }
    .slug-input {
      font: inherit; font-family: var(--f-mono); font-size: 12.5px;
      background: var(--bg-2); border: 1px solid var(--line); border-radius: 6px;
      padding: 4px 10px; color: var(--ink); outline: none;
    }
    .slug-input:focus { border-color: var(--primary); }
    .pub-toggle { font-size: 13px; }

    .head-actions { display: flex; gap: 10px; align-items: center; }
    .head-actions mat-icon { margin-right: 4px; font-size: 18px; }

    /* ───── Split layout: editor (left) + sticky live preview (right) ───── */
    .split {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(360px, 560px);
      gap: 20px;
      align-items: start;
    }
    .split.split-single { grid-template-columns: 1fr; }
    @media (max-width: 1100px) { .split { grid-template-columns: 1fr; } }

    .split-left { min-width: 0; }
    .split-right {
      position: sticky;
      top: 16px;
      /* Sit just under the admin shell topbar (64px) + a small breathing gap.
         The shell already constrains scroll to its sidenav-content, so this
         sticky works inside that scroll container. */
      max-height: calc(100vh - 96px);
      min-height: 480px;
      display: flex;
    }
    @media (max-width: 1100px) { .split-right { position: static; max-height: none; min-height: 600px; } }

    .seo-panel { margin: 0 0 16px; box-shadow: none !important; border: 1px solid var(--line); border-radius: 12px !important; overflow: hidden; }
    .seo-grid { display: grid; gap: 8px; padding-top: 8px; }
    .seo-grid .full { width: 100%; }

    .blocks { display: grid; gap: 16px; margin-top: 24px; }
    .empty {
      background: white; border: 1px dashed var(--line); border-radius: 14px;
      padding: 56px; text-align: center; color: var(--ink-3);
    }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--ink-3); margin-bottom: 8px; }

    .block {
      background: white; border: 1px solid var(--line);
      border-radius: 14px; overflow: hidden;
    }
    .block-head {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 14px;
      background: var(--bg-2); border-bottom: 1px solid var(--line);
    }
    .block-icon {
      color: var(--primary);
      background: color-mix(in oklab, var(--primary) 10%, white);
      border-radius: 8px; padding: 6px;
      font-size: 18px; width: 18px; height: 18px;
      box-sizing: content-box;
    }
    .block-meta { display: grid; gap: 1px; }
    .block-label { font-weight: 500; color: var(--ink); font-size: 14px; }
    .block-sub { font-size: 11px; color: var(--ink-3); font-family: var(--f-mono); letter-spacing: 0.06em; }
    .spacer { flex: 1; }
    .block-body { padding: 18px 22px 22px; }

    .add-bar { display: flex; justify-content: center; padding: 16px 0; }
    .add-bar button mat-icon { margin-right: 4px; }

    :host ::ng-deep .palette .mat-mdc-menu-item { padding: 10px 14px; }
    :host ::ng-deep .palette .mat-mdc-menu-item mat-icon {
      color: var(--primary); background: color-mix(in oklab, var(--primary) 10%, white);
      border-radius: 8px; padding: 6px; box-sizing: content-box;
      font-size: 18px; width: 18px; height: 18px; margin-right: 12px;
    }
    :host ::ng-deep .palette .mat-mdc-menu-item span b { display: block; font-size: 14px; font-weight: 500; color: var(--ink); }
    :host ::ng-deep .palette .palette-sub { display: block; font-size: 11.5px; color: var(--ink-3); line-height: 1.45; margin-top: 2px; max-width: 36ch; white-space: normal; }
  `],
})
export class ContentPageEditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ContentPagesService);
  private snack = inject(MatSnackBar);

  loading = signal(true);
  saving = signal(false);
  dirty = signal(false);
  page = signal<ContentPageDto | null>(null);
  /** Show the right-side live preview pane (hidden by default on narrow screens). */
  previewVisible = signal(this.defaultPreviewVisible());

  // Editable fields (model)
  title = '';
  slug = '';
  published = false;
  seoTitle = '';
  seoDescription = '';
  blocks = signal<AnyBlock[]>([]);

  palette = BLOCK_DEFINITIONS;

  ngOnInit() {
    this.route.paramMap.subscribe((p) => {
      const id = p.get('id');
      if (!id) return;
      this.load(id);
    });
  }

  private load(id: string) {
    this.loading.set(true);
    this.api.get(id).subscribe({
      next: (p) => {
        this.page.set(p);
        this.title = p.title;
        this.slug = p.slug;
        this.published = p.status === 'published';
        this.seoTitle = p.seoTitle ?? '';
        this.seoDescription = p.seoDescription ?? '';
        this.blocks.set(parseBlocks(p.blocksJson));
        this.dirty.set(false);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }

  markDirty() { this.dirty.set(true); }
  onBlockChange() { this.dirty.set(true); }

  togglePreview() { this.previewVisible.update((v) => !v); }
  /** Defaults to visible on screens wide enough to comfortably fit both panes (≈ 1100px+). */
  private defaultPreviewVisible(): boolean {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 1100;
  }

  iconFor(kind: BlockKind): string { return getBlockDefinition(kind)?.icon ?? 'crop_landscape'; }
  labelFor(kind: BlockKind): string { return getBlockDefinition(kind)?.label ?? kind; }

  addBlock(kind: BlockKind) {
    const def = getBlockDefinition(kind);
    if (!def) return;
    this.blocks.update((arr) => [
      ...arr,
      { id: newBlockId(), type: kind, content: def.defaultContent() } as AnyBlock,
    ]);
    this.dirty.set(true);
  }

  deleteBlock(i: number) {
    this.blocks.update((arr) => arr.filter((_, idx) => idx !== i));
    this.dirty.set(true);
  }

  duplicateBlock(i: number) {
    this.blocks.update((arr) => {
      const original = arr[i];
      if (!original) return arr;
      const copy = JSON.parse(JSON.stringify(original)) as AnyBlock;
      copy.id = newBlockId();
      const next = [...arr];
      next.splice(i + 1, 0, copy);
      return next;
    });
    this.dirty.set(true);
  }

  moveBlock(i: number, delta: number) {
    this.blocks.update((arr) => {
      const j = i + delta;
      if (j < 0 || j >= arr.length) return arr;
      const next = [...arr];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    this.dirty.set(true);
  }

  save() {
    const id = this.page()?.id;
    if (!id || this.saving()) return;
    this.saving.set(true);
    this.api.update(id, {
      slug: this.slug,
      title: this.title,
      status: this.published ? 'published' : 'draft',
      template: this.page()?.template ?? null,
      seoTitle: this.seoTitle || null,
      seoDescription: this.seoDescription || null,
      blocksJson: serializeBlocks(this.blocks()),
    }).subscribe({
      next: (saved) => {
        this.page.set(saved);
        this.dirty.set(false);
        this.saving.set(false);
        this.snack.open('Saved', 'Dismiss', { duration: 2500 });
      },
      error: (err) => {
        this.saving.set(false);
        this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 5000 });
      },
    });
  }
}
