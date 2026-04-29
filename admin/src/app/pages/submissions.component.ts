import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ApiService } from '../core/api.service';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  selector: 'app-submissions',
  standalone: true,
  imports: [
    DatePipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
  ],
  template: `
    <header class="page-head">
      <h1>Submissions</h1>
      <p>Email signups and contact-form messages from the public site.</p>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (items().length) {
      <div class="card">
        <table mat-table [dataSource]="items()">
          <ng-container matColumnDef="createdAt">
            <th mat-header-cell *matHeaderCellDef>Received</th>
            <td mat-cell *matCellDef="let row">{{ row.createdAt | date:'medium' }}</td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let row"><b>{{ row.email }}</b></td>
          </ng-container>
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let row">{{ row.name || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="message">
            <th mat-header-cell *matHeaderCellDef>Message</th>
            <td mat-cell *matCellDef="let row">{{ row.message || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="source">
            <th mat-header-cell *matHeaderCellDef>Source</th>
            <td mat-cell *matCellDef="let row">
              <span class="badge">{{ row.source || 'unknown' }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="_actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="confirmDelete(row)">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols;"></tr>
        </table>
      </div>
    } @else if (!loading()) {
      <div class="empty">
        <span class="material-symbols-outlined">inbox</span>
        <p>No submissions yet.</p>
      </div>
    }
  `,
  styles: [`
    .page-head { margin-bottom: 24px; }
    .page-head h1 { font-size: 28px; margin-bottom: 6px; }
    .page-head p { color: var(--ink-3); margin: 0; }
    .card {
      background: white;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      overflow: hidden;
    }
    table { width: 100%; }
    .badge {
      display: inline-block;
      padding: 2px 10px;
      background: var(--bg);
      border-radius: 999px;
      font-size: 11px;
      color: var(--ink-3);
      font-family: 'JetBrains Mono', monospace;
    }
    .actions-col { width: 60px; text-align: right; }
    .empty {
      background: white;
      border: 1px dashed var(--line);
      border-radius: var(--radius);
      padding: 48px;
      text-align: center;
      color: var(--ink-3);
    }
    .empty .material-symbols-outlined { font-size: 40px; opacity: 0.5; }
  `],
})
export class SubmissionsComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  items = signal<any[]>([]);
  loading = signal(false);
  cols = ['createdAt', 'email', 'name', 'message', 'source', '_actions'];

  ngOnInit() { this.load(); }

  async load() {
    this.loading.set(true);
    try {
      const list = await this.api.toPromise(this.api.submissions());
      this.items.set(list);
    } catch (e: any) {
      this.snack.open('Failed to load: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
    } finally {
      this.loading.set(false);
    }
  }

  confirmDelete(row: any) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete submission?', message: 'This cannot be undone.', confirmLabel: 'Delete' },
      width: '400px',
    });
    ref.afterClosed().subscribe(async (yes) => {
      if (!yes) return;
      try {
        await this.api.toPromise(this.api.submissionDelete(row.id));
        this.snack.open('Deleted', 'Dismiss', { duration: 2500 });
        this.load();
      } catch (e: any) {
        this.snack.open('Failed: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
      }
    });
  }
}
