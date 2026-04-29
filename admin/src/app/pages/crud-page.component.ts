import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ApiService } from '../core/api.service';
import { EntityConfig, ENTITIES } from '../core/entity-configs';
import { EntityDialogComponent } from './entity-dialog.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  selector: 'app-crud-page',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>{{ config?.label }}</h1>
        <p>Edit, reorder and delete entries used by the public site.</p>
      </div>
      <button mat-flat-button color="primary" (click)="openCreate()">
        <span class="material-symbols-outlined">add</span>
        New
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (config && items().length) {
      <div class="card">
        <table mat-table [dataSource]="items()">
          @for (col of config.columns; track col.name) {
            <ng-container [matColumnDef]="col.name">
              <th mat-header-cell *matHeaderCellDef>{{ col.label }}</th>
              <td mat-cell *matCellDef="let row">
                @if (typeof row[col.name] === 'boolean') {
                  <span class="badge" [class.badge-on]="row[col.name]">
                    {{ row[col.name] ? 'Yes' : 'No' }}
                  </span>
                } @else {
                  <span class="cell">{{ row[col.name] }}</span>
                }
              </td>
            </ng-container>
          }

          <ng-container matColumnDef="_actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col">Actions</th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="openEdit(row)" aria-label="Edit">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button mat-icon-button (click)="confirmDelete(row)" aria-label="Delete">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </div>
    } @else if (!loading()) {
      <div class="empty">
        <span class="material-symbols-outlined">inbox</span>
        <p>No {{ config?.label?.toLowerCase() }} yet. Click <b>New</b> to add one.</p>
      </div>
    }
  `,
  styles: [`
    .page-head {
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px;
      margin-bottom: 24px;
    }
    .page-head h1 { font-size: 28px; margin-bottom: 6px; }
    .page-head p { color: var(--ink-3); margin: 0; }
    .card {
      background: white;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      overflow: hidden;
    }
    table { width: 100%; }
    .cell { color: var(--ink-2); font-size: 14px; }
    .actions-col { width: 110px; text-align: right; }
    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
      background: var(--line);
      color: var(--ink-3);
    }
    .badge-on { background: var(--primary-soft); color: var(--primary); }
    .empty {
      background: white;
      border: 1px dashed var(--line);
      border-radius: var(--radius);
      padding: 48px;
      text-align: center;
      color: var(--ink-3);
    }
    .empty .material-symbols-outlined { font-size: 40px; opacity: 0.5; }
    .empty p { margin: 8px 0 0; }
    button[mat-flat-button] .material-symbols-outlined { margin-right: 4px; font-size: 18px; }
  `],
})
export class CrudPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  protected typeof = (v: any) => typeof v;

  config: EntityConfig | null = null;
  items = signal<any[]>([]);
  loading = signal(false);
  displayedColumns: string[] = [];

  ngOnInit() {
    this.route.data.subscribe((d) => {
      const key = d['entity'] as string;
      this.config = ENTITIES[key] || null;
      if (this.config) {
        this.displayedColumns = [...this.config.columns.map((c) => c.name), '_actions'];
        this.load();
      }
    });
  }

  async load() {
    if (!this.config) return;
    this.loading.set(true);
    try {
      const list = await this.api.toPromise(this.api.list<any>(this.config.key));
      this.items.set(list);
    } catch (e: any) {
      this.snack.open('Failed to load: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
    } finally {
      this.loading.set(false);
    }
  }

  openCreate() {
    if (!this.config) return;
    const ref = this.dialog.open(EntityDialogComponent, {
      data: { config: this.config, item: null },
      width: '760px',
    });
    ref.afterClosed().subscribe(async (out) => {
      if (!out || !this.config) return;
      try {
        await this.api.toPromise(this.api.create(this.config.key, out));
        this.snack.open('Created', 'Dismiss', { duration: 2500 });
        this.load();
      } catch (e: any) {
        this.snack.open('Failed: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
      }
    });
  }

  openEdit(row: any) {
    if (!this.config) return;
    const ref = this.dialog.open(EntityDialogComponent, {
      data: { config: this.config, item: row },
      width: '760px',
    });
    ref.afterClosed().subscribe(async (out) => {
      if (!out || !this.config) return;
      try {
        await this.api.toPromise(this.api.update(this.config.key, row.id, out));
        this.snack.open('Saved', 'Dismiss', { duration: 2500 });
        this.load();
      } catch (e: any) {
        this.snack.open('Failed: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
      }
    });
  }

  confirmDelete(row: any) {
    if (!this.config) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete entry?',
        message: 'This cannot be undone.',
        confirmLabel: 'Delete',
      },
      width: '400px',
    });
    ref.afterClosed().subscribe(async (yes) => {
      if (!yes || !this.config) return;
      try {
        await this.api.toPromise(this.api.delete(this.config.key, row.id));
        this.snack.open('Deleted', 'Dismiss', { duration: 2500 });
        this.load();
      } catch (e: any) {
        this.snack.open('Failed: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
      }
    });
  }
}
