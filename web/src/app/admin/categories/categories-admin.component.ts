import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminCategoriesService, AdminCategory, CategoryInput } from './admin-categories.service';
import { CategoryFormDialogComponent } from './category-form-dialog.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-categories-admin',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatTooltipModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Categories</h1>
        <p>Create categories first — courses are assigned to a category and the public site filters by them.</p>
      </div>
      <button mat-flat-button color="primary" (click)="openCreate()">
        <mat-icon>add</mat-icon>
        New category
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (loadError()) { <p role="alert">Categories could not be loaded. <button mat-button (click)="load()">Retry</button></p> }
    @if (!loading() && !loadError() && categories().length === 0) {
      <div class="empty">
        <mat-icon>category</mat-icon>
        <p>No categories yet. Add one before creating courses.</p>
      </div>
    } @else if (categories().length) {
      <div class="card">
        <table mat-table [dataSource]="categories()">
          <ng-container matColumnDef="sortOrder">
            <th mat-header-cell *matHeaderCellDef>#</th>
            <td mat-cell *matCellDef="let row">{{ row.sortOrder }}</td>
          </ng-container>
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let row">
              <div class="name-cell">
                <span class="name">{{ row.name }}</span>
                <span class="slug">{{ row.slug }}</span>
              </div>
            </td>
          </ng-container>
          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Description</th>
            <td mat-cell *matCellDef="let row"><span class="desc">{{ row.description }}</span></td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="openEdit(row)" matTooltip="Edit category" aria-label="Edit category"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button (click)="confirmDelete(row)" matTooltip="Delete unused category" aria-label="Delete unused category"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
        </table>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; max-width: 60ch; }
    button[mat-flat-button] mat-icon { margin-right: 4px; }
    .empty { background: white; border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 8px; }
    .card { background: white; border: 1px solid var(--line); border-radius: 8px; overflow-x: auto; margin-top: 16px; }
    table { width: 100%; min-width: 560px; }
    .page-head { flex-wrap: wrap; }
    .name-cell { display: flex; flex-direction: column; gap: 2px; }
    .name-cell .name { font-weight: 500; color: var(--ink); }
    .name-cell .slug { font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .desc { color: var(--ink-2); font-size: 13px; }
    .actions-col { width: 110px; text-align: right; }
  `],
})
export class CategoriesAdminComponent implements OnInit {
  private api = inject(AdminCategoriesService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  loadError = signal(false);
  categories = signal<AdminCategory[]>([]);
  columns = ['sortOrder', 'name', 'description', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.loadError.set(false);
    this.api.list().subscribe({
      next: (data) => { this.categories.set(data); this.loading.set(false); },
      error: (err) => { this.loading.set(false); this.loadError.set(true); this.snack.open('Could not load categories.', 'Dismiss', { duration: 4000 }); },
    });
  }

  openCreate() {
    const ref = this.dialog.open(CategoryFormDialogComponent, { data: { category: null, save: (value: CategoryInput) => this.api.create(value) }, width: '640px', maxWidth: '96vw' });
    ref.afterClosed().subscribe((value: CategoryInput | undefined) => {
      if (!value) return;
      this.snack.open('Category created', 'Dismiss', { duration: 2500 }); this.load();
    });
  }

  openEdit(row: AdminCategory) {
    const ref = this.dialog.open(CategoryFormDialogComponent, { data: { category: row, save: (value: CategoryInput) => this.api.update(row.id, value) }, width: '640px', maxWidth: '96vw' });
    ref.afterClosed().subscribe((value: CategoryInput | undefined) => {
      if (!value) return;
      this.snack.open('Category saved', 'Dismiss', { duration: 2500 }); this.load();
    });
  }

  confirmDelete(row: AdminCategory) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete category?', message: `Remove "${row.name}"? Categories used by courses cannot be deleted.`, confirmLabel: 'Delete' },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.remove(row.id).subscribe({
        next: () => { this.snack.open('Category deleted', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}
