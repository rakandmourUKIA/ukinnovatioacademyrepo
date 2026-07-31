import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { AdminNavItem, AdminNavService, NavItemInput, NavLocation } from './admin-nav.service';
import { NavFormDialogComponent, NavDialogData } from './nav-form-dialog.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { ContentPagesService } from '../../core/services/content-pages.service';
import { FIXED_DESTINATIONS, FIXED_ROUTE_SLUGS } from './destinations';

@Component({
  selector: 'app-navigation-admin',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatTooltipModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Menus</h1>
        <p>The links in the top menu bar and the footer columns. Drag a row to reorder — the site updates on the next page load.</p>
      </div>
      <button mat-flat-button color="primary" (click)="openCreate()">
        <mat-icon>add</mat-icon>
        New menu link
      </button>
    </header>

    <mat-button-toggle-group [value]="location()" (change)="location.set($event.value)" class="switch">
      <mat-button-toggle value="header">
        <mat-icon>menu</mat-icon>
        Header menu
      </mat-button-toggle>
      <mat-button-toggle value="footer">
        <mat-icon>view_column</mat-icon>
        Footer
      </mat-button-toggle>
    </mat-button-toggle-group>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (!loading() && visible().length === 0) {
      <div class="empty">
        <mat-icon>link_off</mat-icon>
        <p>
          No links in this menu yet. Click <b>New menu link</b> to add one —
          or open <b>Site pages</b> and use <b>Add to menu</b> on any page.
        </p>
      </div>
    } @else if (visible().length) {
      <div class="card" cdkDropList (cdkDropListDropped)="drop($event)">
        @for (row of visible(); track row.id) {
          <div class="row" cdkDrag [class.dimmed]="!row.isVisible">
            <div class="drag" cdkDragHandle matTooltip="Drag to reorder">
              <mat-icon>drag_indicator</mat-icon>
            </div>
            <div class="row-main">
              <div class="row-label">
                <span class="label">{{ row.label }}</span>
                @if (row.location === 'footer' && row.group) {
                  <span class="chip">{{ row.group }}</span>
                }
                @if (!row.isVisible) {
                  <span class="chip chip-hidden">hidden</span>
                }
                @if (row.opensInNewTab) {
                  <mat-icon class="tiny" matTooltip="Opens in a new tab">open_in_new</mat-icon>
                }
              </div>
              <span class="path">{{ row.path }}</span>
            </div>
            <div class="row-actions">
              <button
                mat-icon-button
                (click)="toggleVisible(row)"
                [matTooltip]="row.isVisible ? 'Hide from the site' : 'Show on the site'"
              >
                <mat-icon>{{ row.isVisible ? 'visibility' : 'visibility_off' }}</mat-icon>
              </button>
              <button mat-icon-button (click)="openEdit(row)" matTooltip="Edit">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button (click)="confirmDelete(row)" matTooltip="Remove from menu">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
            <div class="drag-preview" *cdkDragPreview>{{ row.label }}</div>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; max-width: 68ch; }
    button[mat-flat-button] mat-icon { margin-right: 4px; }
    .switch { margin-bottom: 16px; }
    .switch mat-icon { font-size: 18px; width: 18px; height: 18px; margin-right: 6px; vertical-align: -4px; }
    .empty { background: white; border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 8px; }
    .empty p { max-width: 46ch; margin: 0 auto; }
    .card { background: white; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
    .row {
      display: flex; align-items: center; gap: 8px;
      padding: 12px 14px;
      border-bottom: 1px solid var(--line-2);
      background: white;
    }
    .row:last-child { border-bottom: none; }
    .row.dimmed .row-main { opacity: 0.55; }
    .drag { display: flex; align-items: center; color: var(--ink-3); cursor: grab; }
    .drag:active { cursor: grabbing; }
    .row-main { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .row-label { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .label { font-weight: 500; color: var(--ink); }
    .path { font-family: var(--f-mono); font-size: 11.5px; color: var(--ink-3); overflow-wrap: anywhere; }
    .chip {
      font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase;
      background: var(--bg-2); color: var(--ink-2); padding: 3px 9px; border-radius: 999px;
    }
    .chip-hidden { background: color-mix(in oklab, var(--ink-3) 18%, white); }
    .tiny { font-size: 14px; width: 14px; height: 14px; color: var(--ink-3); }
    .row-actions { display: flex; align-items: center; }
    .cdk-drag-placeholder { opacity: 0.35; }
    .cdk-drag-preview {
      border-radius: 10px; background: white; padding: 12px 16px;
      box-shadow: 0 12px 32px -10px rgba(20, 30, 80, 0.35);
      font-weight: 500;
    }
  `],
})
export class NavigationAdminComponent implements OnInit {
  private api = inject(AdminNavService);
  private contentPages = inject(ContentPagesService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  items = signal<AdminNavItem[]>([]);
  location = signal<NavLocation>('header');
  destinations = signal<{ label: string; path: string }[]>(FIXED_DESTINATIONS);

  /** Items in the selected menu, in display order. */
  visible = computed(() => this.items().filter((i) => i.location === this.location()));

  /** Footer column headings already in use, offered in the dialog. */
  private groups = computed(() => {
    const seen: string[] = [];
    for (const item of this.items()) {
      if (item.location !== 'footer') continue;
      const group = (item.group ?? '').trim();
      if (group && !seen.includes(group)) seen.push(group);
    }
    return seen;
  });

  ngOnInit() {
    this.load();
    this.loadDestinations();
  }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: (err) => { this.loading.set(false); this.fail(err); },
    });
  }

  /** Published CMS pages become one-click destinations in the link dialog. */
  private loadDestinations() {
    this.contentPages.list().subscribe({
      next: (pages) => {
        const built = pages
          .filter((p) => p.status === 'published' && !FIXED_ROUTE_SLUGS.has(p.slug))
          .map((p) => ({ label: p.title, path: `/p/${p.slug}` }));
        this.destinations.set([...FIXED_DESTINATIONS, ...built]);
      },
      error: () => { /* the fixed list is still usable */ },
    });
  }

  private dialogData(item: AdminNavItem | null): NavDialogData {
    return {
      item,
      defaultLocation: this.location(),
      groups: this.groups(),
      destinations: this.destinations(),
    };
  }

  openCreate() {
    const ref = this.dialog.open(NavFormDialogComponent, { data: this.dialogData(null), width: '660px', maxWidth: '96vw' });
    ref.afterClosed().subscribe((value: NavItemInput | undefined) => {
      if (!value) return;
      this.api.create(value).subscribe({
        next: (created) => {
          this.snack.open('Added to the ' + created.location + ' menu', 'Dismiss', { duration: 2500 });
          this.location.set(created.location);
          this.load();
        },
        error: (err) => this.fail(err),
      });
    });
  }

  openEdit(row: AdminNavItem) {
    const ref = this.dialog.open(NavFormDialogComponent, { data: this.dialogData(row), width: '660px', maxWidth: '96vw' });
    ref.afterClosed().subscribe((value: NavItemInput | undefined) => {
      if (!value) return;
      this.api.update(row.id, value).subscribe({
        next: () => { this.snack.open('Menu link saved', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.fail(err),
      });
    });
  }

  toggleVisible(row: AdminNavItem) {
    const input: NavItemInput = {
      label: row.label,
      path: row.path,
      location: row.location,
      group: row.group,
      isVisible: !row.isVisible,
      opensInNewTab: row.opensInNewTab,
      sortOrder: row.sortOrder,
    };
    this.api.update(row.id, input).subscribe({
      next: () => this.load(),
      error: (err) => this.fail(err),
    });
  }

  /**
   * Reorder within the selected menu only — the server rewrites sort order to
   * 1..n for the ids it is given, leaving the other menu untouched.
   */
  drop(event: CdkDragDrop<unknown>) {
    if (event.previousIndex === event.currentIndex) return;

    const reordered = [...this.visible()];
    moveItemInArray(reordered, event.previousIndex, event.currentIndex);

    // Optimistic: show the new order straight away, reload after the save.
    const others = this.items().filter((i) => i.location !== this.location());
    this.items.set([...others, ...reordered]);

    this.api.reorder(reordered.map((i) => i.id)).subscribe({
      next: () => this.load(),
      error: (err) => { this.fail(err); this.load(); },
    });
  }

  confirmDelete(row: AdminNavItem) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Remove menu link?',
        message: `"${row.label}" will no longer appear in the ${row.location}. The page itself is not deleted.`,
        confirmLabel: 'Remove',
      },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.remove(row.id).subscribe({
        next: () => { this.snack.open('Menu link removed', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.fail(err),
      });
    });
  }

  private fail(err: { error?: { message?: string }; message?: string }) {
    this.snack.open('Failed: ' + (err?.error?.message || err?.message || 'unknown error'), 'Dismiss', { duration: 4500 });
  }
}
