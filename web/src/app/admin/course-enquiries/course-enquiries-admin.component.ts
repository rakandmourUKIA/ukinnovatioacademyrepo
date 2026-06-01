import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminCourseEnquiriesService, AdminCourseEnquiry } from './admin-course-enquiries.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-course-enquiries-admin',
  standalone: true,
  imports: [
    CommonModule,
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
        <h1>Course enquiries</h1>
        <p>Every enquiry sent through a course detail page. Read-only — reply directly from your email client.</p>
      </div>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (!loading() && enquiries().length === 0) {
      <div class="empty">
        <mat-icon>inbox</mat-icon>
        <p>No course enquiries yet.</p>
      </div>
    } @else if (enquiries().length) {
      <div class="card">
        <table mat-table [dataSource]="enquiries()">
          <ng-container matColumnDef="course">
            <th mat-header-cell *matHeaderCellDef>Course</th>
            <td mat-cell *matCellDef="let row">
              <a [href]="'/courses/' + row.courseSlug" target="_blank" rel="noopener">{{ row.courseTitle }}</a>
            </td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let row"><b>{{ row.name }}</b></td>
          </ng-container>

          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let row">
              <a [href]="'mailto:' + row.email">{{ row.email }}</a>
            </td>
          </ng-container>

          <ng-container matColumnDef="phone">
            <th mat-header-cell *matHeaderCellDef>Phone</th>
            <td mat-cell *matCellDef="let row">
              <a [href]="'tel:' + telHref(row.phone)">{{ row.phone }}</a>
            </td>
          </ng-container>

          <ng-container matColumnDef="message">
            <th mat-header-cell *matHeaderCellDef>Remark</th>
            <td mat-cell *matCellDef="let row"><span class="msg">{{ row.message }}</span></td>
          </ng-container>

          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Received</th>
            <td mat-cell *matCellDef="let row" class="muted">{{ row.createdAtUtc | date:'medium' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="confirmDelete(row)" aria-label="Delete">
                <mat-icon>delete</mat-icon>
              </button>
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
    .empty { background: white; border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--ink-3); margin-bottom: 8px; }
    .card { background: white; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; margin-top: 16px; }
    table { width: 100%; }
    .msg {
      display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical;
      overflow: hidden; color: var(--ink-2); font-size: 13.5px; line-height: 1.45;
      max-width: 420px;
    }
    .muted { color: var(--ink-3); font-size: 12.5px; font-family: var(--f-mono); }
    .actions-col { width: 60px; text-align: right; }
    td a { color: var(--primary); text-decoration: underline; }
  `],
})
export class CourseEnquiriesAdminComponent implements OnInit {
  private api = inject(AdminCourseEnquiriesService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  enquiries = signal<AdminCourseEnquiry[]>([]);
  columns = ['course', 'name', 'email', 'phone', 'message', 'date', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (data) => { this.enquiries.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }

  telHref(phone: string): string {
    return (phone || '').replace(/[^+\d]/g, '');
  }

  confirmDelete(row: AdminCourseEnquiry) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete enquiry?', message: `Remove enquiry from ${row.name} (${row.email})?`, confirmLabel: 'Delete' },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.remove(row.id).subscribe({
        next: () => { this.snack.open('Deleted', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}
