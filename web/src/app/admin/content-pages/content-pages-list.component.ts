import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ContentPagesService, ContentPageSummary } from '../../core/services/content-pages.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { TemplatePickerDialogComponent, TemplatePickerResult } from './template-picker-dialog.component';
import { serializeBlocks, newBlockId } from '../../blocks/block-types';
import { AdminNavItem, AdminNavService, NavItemInput } from '../navigation/admin-nav.service';
import { NavFormDialogComponent } from '../navigation/nav-form-dialog.component';
import { FIXED_ROUTE_SLUGS, publicPathForSlug } from '../navigation/destinations';
import { AdminSearchComponent } from '../shared/admin-search.component';
import { finalize, map } from 'rxjs';
import { parseEditablePageBlocks } from '../shared/parse-editable-page-blocks';

@Component({
  selector: 'app-content-pages-list',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    RouterLink,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatTooltipModule,
    AdminSearchComponent,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Site pages</h1>
        <p>Build new pages from blocks — hero, rich text, cards, FAQ, CTA strip and more.</p>
      </div>
      <button mat-flat-button color="primary" (click)="openTemplatePicker()" [disabled]="creating()">
        <mat-icon>add</mat-icon>
        {{ creating() ? 'Creating…' : 'New page' }}
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (!loading() && pages().length === 0) {
      <div class="empty">
        <mat-icon>auto_stories</mat-icon>
        <p>No pages yet. Click <b>New page</b> to build the first one.</p>
      </div>
    } @else if (pages().length) {
      <app-admin-search label="Search pages" [query]="query()" (queryChange)="query.set($event)" [count]="filtered().length" [total]="pages().length" />
      <div class="card">
        <table mat-table [dataSource]="filtered()">
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Title</th>
            <td mat-cell *matCellDef="let row">
              <div class="title-cell">
                <span class="title">{{ row.title }}</span>
                <span class="slug">{{ publicPath(row.slug) }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let row">
              <span class="pill" [class.pill-pub]="row.status === 'published'">{{ row.status }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="updated">
            <th mat-header-cell *matHeaderCellDef>Last updated</th>
            <td mat-cell *matCellDef="let row" class="muted">
              {{ (row.updatedAtUtc || row.createdAtUtc) | date:'medium' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              @if (row.status === 'published') {
                <a mat-icon-button [href]="publicPath(row.slug)" target="_blank" rel="noopener" matTooltip="View published page" aria-label="View published page"><mat-icon>open_in_new</mat-icon></a>
              }
              <a mat-icon-button [routerLink]="['/admin/content-pages', row.id]" aria-label="Edit" matTooltip="Edit">
                <mat-icon>edit</mat-icon>
              </a>
              <button mat-icon-button (click)="addToMenu(row)" [disabled]="row.status !== 'published'" aria-label="Add published page to menu" matTooltip="Add published page to a menu">
                <mat-icon>playlist_add</mat-icon>
              </button>
              <button mat-icon-button (click)="clonePage(row)" [disabled]="cloning()" aria-label="Duplicate" matTooltip="Duplicate">
                <mat-icon>content_copy</mat-icon>
              </button>
              <button mat-icon-button (click)="confirmDelete(row)" [disabled]="fixedSlugs.has(row.slug)" aria-label="Delete custom page" matTooltip="Delete custom page">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
          <tr *matNoDataRow><td [attr.colspan]="columns.length" class="no-results">No pages match this search.</td></tr>
        </table>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; }
    button[mat-flat-button] mat-icon { margin-right: 4px; }
    .empty { background: white; border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--ink-3); margin-bottom: 8px; }
    .card { background: white; border: 1px solid var(--line); border-radius: 8px; overflow-x: auto; margin-top: 16px; }
    table { width: 100%; min-width: 680px; }
    .page-head { flex-wrap: wrap; }
    .no-results { padding: 32px; text-align: center; color: var(--ink-2); }
    .title-cell { display: flex; flex-direction: column; gap: 2px; }
    .title-cell .title { font-weight: 500; color: var(--ink); }
    .title-cell .slug { font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .pill {
      font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase;
      background: var(--bg-2); color: var(--ink-2); padding: 4px 10px; border-radius: 999px;
    }
    .pill-pub { background: color-mix(in oklab, var(--gold) 22%, white); color: var(--gold-deep); }
    .muted { color: var(--ink-3); font-size: 12.5px; font-family: var(--f-mono); }
    .actions-col { width: 240px; text-align: right; white-space: nowrap; }
  `],
})
export class ContentPagesListComponent implements OnInit {
  private api = inject(ContentPagesService);
  private nav = inject(AdminNavService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private router = inject(Router);

  loading = signal(false);
  creating = signal(false);
  cloning = signal(false);
  pages = signal<ContentPageSummary[]>([]);
  query = signal('');
  publicPath = publicPathForSlug;
  fixedSlugs = FIXED_ROUTE_SLUGS;
  filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.pages().filter((page) => !query || [page.title, page.slug, page.status].join(' ').toLowerCase().includes(query));
  });
  columns = ['title', 'status', 'updated', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (data) => { this.pages.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }

  openTemplatePicker() {
    const ref = this.dialog.open(TemplatePickerDialogComponent, { width: '880px', maxWidth: '96vw' });
    ref.afterClosed().subscribe((result: TemplatePickerResult | undefined) => {
      if (!result) return;
      this.creating.set(true);
      const blocks = result.template.blocks();
      // server normalises the slug — we can hand it the raw title
      this.api.create({
        slug: result.title,
        title: result.title,
        status: 'draft',
        template: result.template.key,
        seoTitle: null,
        seoDescription: null,
        blocksJson: JSON.stringify(blocks),
      }).subscribe({
        next: (created) => {
          this.creating.set(false);
          this.router.navigate(['/admin/content-pages', created.id]);
        },
        error: (err) => {
          this.creating.set(false);
          this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 5000 });
        },
      });
    });
  }

  /** Put this page in the header or footer menu without leaving the list. */
  addToMenu(row: ContentPageSummary) {
    if (row.status !== 'published') return;
    // Existing footer column headings make the dialog's column field usable;
    // if the lookup fails we still open the dialog, just without the hint.
    this.nav.list().subscribe({
      next: (items) => this.openMenuDialog(row, items),
      error: () => this.openMenuDialog(row, []),
    });
  }

  private openMenuDialog(row: ContentPageSummary, existing: AdminNavItem[]) {
    const groups: string[] = [];
    for (const item of existing) {
      const group = (item.group ?? '').trim();
      if (item.location === 'footer' && group && !groups.includes(group)) groups.push(group);
    }

    const ref = this.dialog.open(NavFormDialogComponent, {
      data: {
        item: null,
        defaultLocation: 'header' as const,
        groups,
        destinations: [],
        prefill: { label: row.title.slice(0, 80), path: publicPathForSlug(row.slug) },
        save: (value: NavItemInput) => this.nav.create(value),
      },
      width: '660px',
      maxWidth: '96vw',
    });

    ref.afterClosed().subscribe((value: NavItemInput | undefined) => {
      if (!value) return;
      this.snack.open(`Added to the ${value.location} menu`, 'View menus', { duration: 6000 })
        .onAction().subscribe(() => this.router.navigate(['/admin/navigation']));
    });
  }

  /** Duplicate an existing page: fetch full content, post a new page with fresh
   *  block IDs and a "-copy" slug suffix. Lands the admin in the new page editor. */
  clonePage(row: ContentPageSummary) {
    if (this.cloning()) return;
    this.cloning.set(true);
    this.api.get(row.id).pipe(
      map((full) => ({ full, blocks: parseEditablePageBlocks(full.blocksJson) })),
    ).subscribe({
      next: ({ full, blocks: originalBlocks }) => {
        // re-stamp block ids so the editor can track them independently
        const blocks = originalBlocks.map((b) => ({ ...b, id: newBlockId() }));
        let index = 1;
        let slug: string;
        do {
          const suffix = index === 1 ? '-copy' : '-copy-' + index;
          slug = row.slug.slice(0, 220 - suffix.length) + suffix;
          index++;
        } while (this.pages().some((page) => page.slug === slug));
        this.api.create({
          slug,
          title: ('Copy of ' + (full.title || 'page')).slice(0, 220),
          status: 'draft',
          template: full.template,
          seoTitle: full.seoTitle,
          seoDescription: full.seoDescription,
          blocksJson: serializeBlocks(blocks),
        }).pipe(finalize(() => this.cloning.set(false))).subscribe({
          next: (created) => {
            this.snack.open('Page duplicated', 'Dismiss', { duration: 2500 });
            this.router.navigate(['/admin/content-pages', created.id]);
          },
          error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 5000 }),
        });
      },
      error: (err) => { this.cloning.set(false); this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }); },
    });
  }

  confirmDelete(row: ContentPageSummary) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete page?', message: `"${row.title}" and all its blocks will be removed. This cannot be undone.`, confirmLabel: 'Delete' },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.remove(row.id).subscribe({
        next: () => { this.snack.open('Page deleted', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}
