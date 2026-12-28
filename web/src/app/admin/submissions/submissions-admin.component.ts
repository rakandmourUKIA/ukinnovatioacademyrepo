import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminDetailsData, AdminDetailsDialogComponent } from '../shared/admin-details-dialog.component';
import { AdminSearchComponent } from '../shared/admin-search.component';

import { AdminSubmissionsService, ContactSubmission } from './admin-submissions.service';

@Component({
  selector: 'app-submissions-admin',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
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
        <h1>Contact form</h1>
        <p>{{ submissions().length }} messages</p>
      </div>
      <button mat-stroked-button (click)="load()" [disabled]="loading()">
        <mat-icon>refresh</mat-icon>
        Refresh
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (loadError()) {
      <p class="load-error" role="alert">Messages could not be loaded. <button mat-button (click)="load()">Retry</button></p>
    }

    @if (!loading() && !loadError() && submissions().length === 0) {
      <div class="empty">
        <mat-icon>mail</mat-icon>
        <p>No submissions yet. Messages from the public contact form will appear here.</p>
      </div>
    } @else if (submissions().length) {
      <app-admin-search label="Search messages" [query]="query()" (queryChange)="query.set($event)" [count]="filtered().length" [total]="submissions().length" />

      <div class="card">
        <table mat-table [dataSource]="filtered()">
          <ng-container matColumnDef="createdAtUtc">
            <th mat-header-cell *matHeaderCellDef>Received</th>
            <td mat-cell *matCellDef="let row">
              {{ row.createdAtUtc | date:'d MMM y, HH:mm' }}
            </td>
          </ng-container>
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let row"><button type="button" class="record-open" (click)="view(row)">{{ row.name }}</button><div class="sender-email">{{ row.email }}</div></td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let row">
              <span class="email">{{ row.email }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="company">
            <th mat-header-cell *matHeaderCellDef>Company</th>
            <td mat-cell *matCellDef="let row">{{ row.company || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="message">
            <th mat-header-cell *matHeaderCellDef>Message</th>
            <td mat-cell *matCellDef="let row">
              <span class="msg">{{ row.message }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Details</th>
            <td mat-cell *matCellDef="let row"><button mat-icon-button type="button" (click)="view(row)" matTooltip="Read full message" [attr.aria-label]="'Read message from ' + row.name"><mat-icon>visibility</mat-icon></button></td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
          <tr *matNoDataRow><td [attr.colspan]="columns.length" class="no-results">No messages match this search.</td></tr>
        </table>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; }
    button mat-icon { margin-right: 4px; }
    .empty { background: white; border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 8px; }
    .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
    .search { flex: 1; max-width: 420px; height: 40px; border: 1px solid var(--line); border-radius: 10px; padding: 0 14px; font: inherit; outline: none; background: var(--bg); }
    .search:focus { border-color: var(--primary); box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent); }
    .count { font-family: var(--f-mono); font-size: 12px; color: var(--ink-3); }
    .card { background: white; border: 1px solid var(--line); border-radius: 8px; overflow-x: auto; }
    table { width: 100%; min-width: 640px; }
    .record-open { background: none; padding: 0; border: 0; color: var(--ink); font: inherit; font-weight: 600; text-align: left; }
    .record-open:hover { text-decoration: underline; }
    .record-open:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
    .sender-email { color: var(--ink-2); font-size: 13px; margin-top: 4px; }
    td { vertical-align: top; padding-top: 14px; padding-bottom: 14px; overflow-wrap: anywhere; }
    .page-head { flex-wrap: wrap; }
    .no-results { padding: 32px 20px; text-align: center; color: var(--ink-2); }
    .load-error { padding: 12px; background: #fff1f0; color: #842029; }
    .email { color: var(--primary); }
    .msg { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; max-width: 460px; color: var(--ink-2); font-size: 13px; line-height: 1.5; }
  `],
})
export class SubmissionsAdminComponent implements OnInit {
  private api = inject(AdminSubmissionsService);
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  loading = signal(false);
  loadError = signal(false);
  submissions = signal<ContactSubmission[]>([]);
  query = signal('');
  columns = ['name', 'message', 'createdAtUtc', 'actions'];

  view(row: ContactSubmission) {
    const data: AdminDetailsData = {
      title: 'Message from ' + row.name,
      fields: [{ label: 'Email', value: row.email, copy: true }, { label: 'Company', value: row.company }, { label: 'Received', value: row.createdAtUtc, date: true }],
      messages: [{ label: 'Message', value: row.message }],
    };
    this.dialog.open(AdminDetailsDialogComponent, { data, width: '780px', maxWidth: '96vw', maxHeight: '92vh' });
  }

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.submissions();
    return this.submissions().filter((s) =>
      [s.name, s.email, s.company ?? '', s.message].join(' ').toLowerCase().includes(q),
    );
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.loadError.set(false);
    this.api.list().subscribe({
      next: (data) => { this.submissions.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(true);
        this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }
}
