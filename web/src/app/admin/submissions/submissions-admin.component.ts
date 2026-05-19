import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminSubmissionsService, ContactSubmission } from './admin-submissions.service';

@Component({
  selector: 'app-submissions-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Contact form</h1>
        <p>Messages submitted through the public contact page.</p>
      </div>
      <button mat-stroked-button (click)="load()" [disabled]="loading()">
        <mat-icon>refresh</mat-icon>
        Refresh
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (!loading() && submissions().length === 0) {
      <div class="empty">
        <mat-icon>mail</mat-icon>
        <p>No submissions yet. Messages from the public contact form will appear here.</p>
      </div>
    } @else if (submissions().length) {
      <div class="toolbar">
        <input
          class="search"
          type="search"
          placeholder="Search name, email, company or message…"
          [ngModel]="query()"
          (ngModelChange)="query.set($event)"
        />
        <span class="count">{{ filtered().length }} of {{ submissions().length }}</span>
      </div>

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
            <td mat-cell *matCellDef="let row">{{ row.name }}</td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let row">
              <a [href]="'mailto:' + row.email" class="email">{{ row.email }}</a>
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
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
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
    .card { background: white; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
    table { width: 100%; }
    .email { color: var(--primary); }
    .msg { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; max-width: 460px; color: var(--ink-2); font-size: 13px; line-height: 1.5; }
  `],
})
export class SubmissionsAdminComponent implements OnInit {
  private api = inject(AdminSubmissionsService);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  submissions = signal<ContactSubmission[]>([]);
  query = signal('');
  columns = ['createdAtUtc', 'name', 'email', 'company', 'message'];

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
    this.api.list().subscribe({
      next: (data) => { this.submissions.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }
}
