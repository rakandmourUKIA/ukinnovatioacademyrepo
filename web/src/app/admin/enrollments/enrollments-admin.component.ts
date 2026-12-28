import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { Observable } from 'rxjs';

import { Inject } from '@angular/core';
import { EnrollmentsService, EnrollmentDto } from '../../core/customer-auth/enrollments.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { AdminDetailsData, AdminDetailsDialogComponent } from '../shared/admin-details-dialog.component';
import { AdminDialogSave, AdminSaveErrorComponent } from '../shared/admin-dialog-save';
import { AdminSearchComponent } from '../shared/admin-search.component';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';
interface DecisionInput { couponCode: string; adminNote: string; }

@Component({
  selector: 'app-enrollments-admin',
  standalone: true,
  imports: [
    CommonModule, DatePipe, FormsModule,
    MatTableModule, MatButtonModule, MatIconModule, MatProgressBarModule,
    MatSnackBarModule, MatChipsModule, MatTooltipModule,
    MatButtonToggleModule, AdminSearchComponent,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Course enrolments</h1>
        <p>{{ rows().length }} requests</p>
      </div>
      <div class="counts">
        <span class="cnt"><b>{{ pendingCount() }}</b> pending</span>
        <span class="cnt"><b>{{ approvedCount() }}</b> approved</span>
        <span class="cnt"><b>{{ rejectedCount() }}</b> rejected</span>
      </div>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <div class="filters">
      <mat-button-toggle-group [value]="filter()" (change)="filter.set($event.value)" aria-label="Filter enrolment status">
        @for (f of filters; track f) { <mat-button-toggle [value]="f">{{ label(f) }}</mat-button-toggle> }
      </mat-button-toggle-group>
    </div>
    <app-admin-search label="Search enrolments" [query]="query()" (queryChange)="query.set($event)" [count]="filtered().length" [total]="rows().length" />

    @if (!loading() && filtered().length === 0) {
      <div class="empty">
        <mat-icon>inbox</mat-icon>
        <p>{{ query() ? 'No requests match this search.' : 'No ' + (filter() === 'all' ? 'enrolment requests' : filter() + ' enrolments') + ' yet.' }}</p>
      </div>
    } @else if (filtered().length) {
      <div class="card">
        <table mat-table [dataSource]="filtered()">
          <ng-container matColumnDef="customer">
            <th mat-header-cell *matHeaderCellDef>Customer</th>
            <td mat-cell *matCellDef="let row">
              <div class="who">
                <button class="name record-open" type="button" (click)="view(row)">{{ row.customerName }}</button>
                <span class="email">{{ row.customerEmail }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="course">
            <th mat-header-cell *matHeaderCellDef>Course</th>
            <td mat-cell *matCellDef="let row">
              <span class="course-link">{{ row.courseTitle }}</span>
              @if (row.message) {
                <div class="msg" matTooltip="Customer's message">"{{ row.message }}"</div>
              }
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let row">
              <span class="pill" [attr.data-status]="row.status">{{ row.status }}</span>
              @if (row.couponCode) {
                <div class="coupon"><code>{{ row.couponCode }}</code></div>
              }
            </td>
          </ng-container>

          <ng-container matColumnDef="received">
            <th mat-header-cell *matHeaderCellDef>Received</th>
            <td mat-cell *matCellDef="let row" class="muted">
              {{ row.createdAtUtc | date:'medium' }}
              @if (row.decidedAtUtc) {
                <div>Decided {{ row.decidedAtUtc | date:'shortDate' }}</div>
              }
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="view(row)" matTooltip="Read full request" aria-label="Read full request"><mat-icon>visibility</mat-icon></button>
              <button mat-flat-button color="primary" (click)="decide(row, 'approved')" [disabled]="row.status === 'approved'">
                Approve
              </button>
              <button mat-stroked-button (click)="decide(row, 'rejected')" [disabled]="row.status === 'rejected'">
                Reject
              </button>
              <button mat-icon-button (click)="confirmDelete(row)" matTooltip="Delete record" aria-label="Delete enrolment record">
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
    .page-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; max-width: 60ch; }
    .counts { display: flex; gap: 14px; align-items: center; }
    .cnt {
      font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
      color: var(--ink-3);
    }
    .cnt b { color: var(--ink); font-family: var(--f-display); font-size: 22px; letter-spacing: -0.02em; margin-right: 6px; }

    .filters { display: flex; gap: 8px; margin: 16px 0; overflow-x: auto; }
    .filter {
      background: white; border: 1px solid var(--line); border-radius: 999px;
      padding: 6px 14px; font: inherit; font-size: 13px; color: var(--ink-2);
      cursor: pointer; transition: background 0.12s, color 0.12s, border-color 0.12s;
    }
    .filter:hover { color: var(--ink); border-color: var(--ink-3); }
    .filter.active { background: var(--ink); color: var(--gold); border-color: var(--ink); }

    .empty { background: white; border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--ink-3); margin-bottom: 8px; }

    .card { background: white; border: 1px solid var(--line); border-radius: 8px; overflow-x: auto; margin-top: 8px; }
    table { width: 100%; min-width: 900px; }
    td { vertical-align: top; padding-top: 14px; padding-bottom: 14px; overflow-wrap: anywhere; }

    .who { display: flex; flex-direction: column; gap: 2px; }
    .who .name { font-weight: 500; color: var(--ink); }
    .record-open { background: none; padding: 0; border: 0; font: inherit; text-align: left; }
    .record-open:hover { text-decoration: underline; }
    .record-open:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
    .who .email { font-size: 13px; color: var(--ink-2); }

    .course-link { display: inline-flex; align-items: center; gap: 6px; color: var(--ink); font-weight: 500; }
    .course-link mat-icon.ext { font-size: 13px; width: 13px; height: 13px; color: var(--ink-3); }
    .msg { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; color: var(--ink-2); font-size: 13px; line-height: 1.6; margin-top: 4px; max-width: 38ch; }

    .pill {
      display: inline-block; font-family: var(--f-mono); font-size: 10.5px;
      letter-spacing: 0.1em; text-transform: uppercase;
      padding: 4px 10px; border-radius: 999px;
      background: var(--bg-2); color: var(--ink-2); border: 1px solid var(--line);
    }
    .pill[data-status="approved"] { background: color-mix(in oklab, var(--gold) 18%, white); color: var(--gold-deep); border-color: color-mix(in oklab, var(--gold) 32%, white); }
    .pill[data-status="rejected"] { background: color-mix(in oklab, oklch(0.65 0.18 25) 10%, white); color: oklch(0.45 0.18 25); border-color: color-mix(in oklab, oklch(0.65 0.18 25) 22%, white); }
    .pill[data-status="pending"]  { background: color-mix(in oklab, var(--primary) 8%, white); color: var(--primary); border-color: color-mix(in oklab, var(--primary) 25%, white); }
    .coupon { margin-top: 4px; }
    .coupon code { font-family: var(--f-mono); font-size: 12px; color: var(--gold-deep); background: color-mix(in oklab, var(--gold) 10%, white); padding: 2px 8px; border-radius: 6px; }

    .muted { color: var(--ink-3); font-size: 12.5px; font-family: var(--f-mono); }
    .actions-col { width: 310px; text-align: right; white-space: nowrap; }
    .actions-col button { margin-left: 4px; }
  `],
})
export class EnrollmentsAdminComponent implements OnInit {
  private api = inject(EnrollmentsService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  rows = signal<EnrollmentDto[]>([]);
  filter = signal<StatusFilter>('all');
  query = signal('');
  filters: StatusFilter[] = ['all', 'pending', 'approved', 'rejected'];
  columns = ['customer', 'course', 'status', 'received', 'actions'];

  pendingCount  = computed(() => this.rows().filter((r) => r.status === 'pending').length);
  approvedCount = computed(() => this.rows().filter((r) => r.status === 'approved').length);
  rejectedCount = computed(() => this.rows().filter((r) => r.status === 'rejected').length);

  filtered = computed<EnrollmentDto[]>(() => {
    const f = this.filter();
    const query = this.query().trim().toLowerCase();
    return this.rows().filter((row) => (f === 'all' || row.status === f) && (!query || [row.customerName, row.customerEmail, row.courseTitle, row.message, row.adminNote, row.couponCode].join(' ').toLowerCase().includes(query)));
  });

  view(row: EnrollmentDto) {
    const data: AdminDetailsData = {
      title: row.customerName,
      fields: [{ label: 'Email', value: row.customerEmail, copy: true }, { label: 'Course', value: row.courseTitle }, { label: 'Status', value: row.status }, { label: 'Received', value: row.createdAtUtc, date: true }, { label: 'Coupon code', value: row.couponCode, copy: true }, { label: 'Decision date', value: row.decidedAtUtc, date: true }],
      messages: [{ label: 'Customer message', value: row.message }, { label: 'Note for the customer', value: row.adminNote }],
    };
    this.dialog.open(AdminDetailsDialogComponent, { data, width: '780px', maxWidth: '96vw', maxHeight: '92vh' });
  }

  ngOnInit() { this.load(); }

  label(f: StatusFilter): string {
    const counts: Record<StatusFilter, number> = {
      all: this.rows().length,
      pending: this.pendingCount(),
      approved: this.approvedCount(),
      rejected: this.rejectedCount(),
    };
    const name = f.charAt(0).toUpperCase() + f.slice(1);
    return `${name} (${counts[f]})`;
  }

  load() {
    this.loading.set(true);
    this.api.adminList().subscribe({
      next: (data) => { this.rows.set(data); this.loading.set(false); },
      error: (err) => { this.loading.set(false); this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }); },
    });
  }

  decide(row: EnrollmentDto, status: 'approved' | 'rejected') {
    const ref = this.dialog.open(EnrollmentDecisionDialogComponent, {
      data: { row, status, save: (value: DecisionInput) => this.api.adminDecide(row.id, status, value.couponCode || undefined, value.adminNote || undefined) },
      width: '480px',
      maxWidth: '96vw',
    });
    ref.afterClosed().subscribe((result: { couponCode: string; adminNote: string } | undefined) => {
      if (!result) return;
      this.snack.open(`Enrolment ${status}`, 'Dismiss', { duration: 2500 }); this.load();
    });
  }

  confirmDelete(row: EnrollmentDto) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete enrolment record?', message: `Remove ${row.customerName}'s request for "${row.courseTitle}"?`, confirmLabel: 'Delete' },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.adminDelete(row.id).subscribe({
        next: () => { this.snack.open('Deleted', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Decision dialog (inline so we don't sprinkle yet another file)
// ─────────────────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-enrollment-decision-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, AdminSaveErrorComponent],
  template: `
    <h2 mat-dialog-title>
      {{ data.status === 'approved' ? 'Approve enrolment' : 'Reject enrolment' }}
    </h2>
    <mat-dialog-content>
      <app-admin-save-error [message]="submission.error()" />
      <p class="lead">
        <b>{{ data.row.customerName }}</b> requested <b>{{ data.row.courseTitle }}</b>.
      </p>
      @if (data.row.message) { <p class="customer-message">{{ data.row.message }}</p> }
      @if (data.status === 'approved') {
        <mat-form-field appearance="outline" class="full">
          <mat-label>Coupon code (visible to the customer)</mat-label>
          <input matInput [(ngModel)]="couponCode" maxlength="120" [disabled]="submission.saving()" placeholder="e.g. UKIA-AGENTIC-2026" />
          <mat-hint>Leave blank to approve without a coupon. The customer can copy this from their dashboard.</mat-hint>
        </mat-form-field>
      }
      <mat-form-field appearance="outline" class="full">
        <mat-label>{{ data.status === 'approved' ? 'Note for the customer (optional)' : 'Reason (visible to the customer)' }}</mat-label>
        <textarea matInput rows="5" [(ngModel)]="adminNote" maxlength="2000" [disabled]="submission.saving()"></textarea>
        <mat-hint>{{ adminNote.length }} / 2000</mat-hint>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="ref.close()" [disabled]="submission.saving()">Cancel</button>
      <button mat-flat-button [color]="data.status === 'approved' ? 'primary' : 'warn'" type="button" (click)="confirm()" [disabled]="submission.saving() || couponCode.length > 120 || adminNote.length > 2000">
        {{ submission.saving() ? 'Saving...' : (data.status === 'approved' ? 'Approve' : 'Reject') }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    :host { display: block; }
    mat-dialog-content { min-width: 0; display: grid; gap: 16px; }
    .customer-message { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 15px; line-height: 1.7; }
    .lead { color: var(--ink-2); font-size: 14px; line-height: 1.55; margin: 0; }
    .full { width: 100%; }
    @media (max-width: 600px) { mat-dialog-content { min-width: 0; } }
  `],
})
export class EnrollmentDecisionDialogComponent {
  submission: AdminDialogSave<DecisionInput>;
  couponCode = '';
  adminNote = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { row: EnrollmentDto; status: 'approved' | 'rejected'; save: (value: DecisionInput) => Observable<unknown> },
    public ref: MatDialogRef<EnrollmentDecisionDialogComponent, { couponCode: string; adminNote: string } | undefined>,
  ) {
    this.submission = new AdminDialogSave(ref);
    this.couponCode = data.row.couponCode ?? '';
    this.adminNote = data.row.adminNote ?? '';
  }

  confirm() {
    if (this.couponCode.length > 120 || this.adminNote.length > 2000) return;
    this.submission.run({ couponCode: this.couponCode.trim(), adminNote: this.adminNote.trim() }, this.data.save);
  }
}
