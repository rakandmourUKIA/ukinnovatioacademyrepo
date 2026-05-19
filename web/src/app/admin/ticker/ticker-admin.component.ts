import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminTickerService, TickerItem, TickerInput } from './admin-ticker.service';
import { TickerFormDialogComponent } from './ticker-form-dialog.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-ticker-admin',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Top strip</h1>
        <p>Scrolling taglines shown in the strip at the very top of the public site.</p>
      </div>
      <button mat-flat-button color="primary" (click)="openCreate()">
        <mat-icon>add</mat-icon>
        New tagline
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (!loading() && items().length === 0) {
      <div class="empty">
        <mat-icon>campaign</mat-icon>
        <p>No taglines yet. Add one — it appears in the top strip immediately.</p>
      </div>
    } @else if (items().length) {
      <div class="card">
        <table mat-table [dataSource]="items()">
          <ng-container matColumnDef="sortOrder">
            <th mat-header-cell *matHeaderCellDef>#</th>
            <td mat-cell *matCellDef="let row">{{ row.sortOrder }}</td>
          </ng-container>
          <ng-container matColumnDef="text">
            <th mat-header-cell *matHeaderCellDef>Tagline</th>
            <td mat-cell *matCellDef="let row">{{ row.text }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="openEdit(row)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button (click)="confirmDelete(row)"><mat-icon>delete</mat-icon></button>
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
    .card { background: white; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; margin-top: 16px; }
    table { width: 100%; }
    .actions-col { width: 110px; text-align: right; }
  `],
})
export class TickerAdminComponent implements OnInit {
  private api = inject(AdminTickerService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  items = signal<TickerItem[]>([]);
  columns = ['sortOrder', 'text', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: (err) => { this.loading.set(false); this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }); },
    });
  }

  openCreate() {
    const ref = this.dialog.open(TickerFormDialogComponent, { data: { item: null }, width: '620px' });
    ref.afterClosed().subscribe((value: TickerInput | undefined) => {
      if (!value) return;
      this.api.create(value).subscribe({
        next: () => { this.snack.open('Tagline added', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }

  openEdit(row: TickerItem) {
    const ref = this.dialog.open(TickerFormDialogComponent, { data: { item: row }, width: '620px' });
    ref.afterClosed().subscribe((value: TickerInput | undefined) => {
      if (!value) return;
      this.api.update(row.id, value).subscribe({
        next: () => { this.snack.open('Tagline saved', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }

  confirmDelete(row: TickerItem) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete tagline?', message: `"${row.text}" will be removed from the top strip.`, confirmLabel: 'Delete' },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.remove(row.id).subscribe({
        next: () => { this.snack.open('Tagline deleted', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}
