import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminPeopleService, AdminPerson, PersonInput } from './admin-people.service';
import { PersonFormDialogComponent } from './person-form-dialog.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminDetailsData, AdminDetailsDialogComponent } from '../shared/admin-details-dialog.component';

@Component({
  selector: 'app-people-admin',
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
        <h1>Our People</h1>
        <p>Team members shown on the public Our People page.</p>
      </div>
      <button mat-flat-button color="primary" (click)="openCreate()">
        <mat-icon>add</mat-icon>
        New person
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (!loading() && people().length === 0) {
      <div class="empty">
        <mat-icon>group_add</mat-icon>
        <p>No team members yet. Click <b>New person</b> to add the first one.</p>
      </div>
    } @else if (people().length) {
      <div class="card">
        <table mat-table [dataSource]="people()">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let row">
              <div class="name-cell">
                @if (row.imageUrl) {
                  <img class="avatar" [src]="row.imageUrl" alt="" />
                } @else {
                  <div class="avatar avatar-empty"><mat-icon>person</mat-icon></div>
                }
                <div class="name-text">
                  <button class="name record-open" type="button" (click)="view(row)">{{ row.name }}</button>
                  @if (row.role) { <span class="role">{{ row.role }}</span> }
                </div>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="bio">
            <th mat-header-cell *matHeaderCellDef>Bio</th>
            <td mat-cell *matCellDef="let row">
              <span class="bio">{{ row.bio }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="sortOrder">
            <th mat-header-cell *matHeaderCellDef>Order</th>
            <td mat-cell *matCellDef="let row" class="num">{{ row.sortOrder }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="view(row)" matTooltip="Read full profile" aria-label="Read full profile"><mat-icon>visibility</mat-icon></button>
              <button mat-icon-button (click)="openEdit(row)" aria-label="Edit" matTooltip="Edit person">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button (click)="confirmDelete(row)" aria-label="Delete" matTooltip="Remove person">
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
    button[mat-flat-button] mat-icon { margin-right: 4px; }
    .empty { background: white; border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--ink-3); margin-bottom: 8px; }
    .card { background: white; border: 1px solid var(--line); border-radius: 8px; overflow-x: auto; margin-top: 16px; }
    table { width: 100%; min-width: 680px; }
    .page-head { flex-wrap: wrap; }
    .name-cell { display: flex; align-items: center; gap: 14px; }
    .avatar {
      width: 44px; height: 44px; border-radius: 50%;
      object-fit: cover; background: var(--bg-2);
      border: 1px solid var(--line); flex-shrink: 0;
      display: block;
    }
    .avatar-empty { display: grid; place-items: center; color: var(--ink-4); }
    .avatar-empty mat-icon { font-size: 22px; width: 22px; height: 22px; }
    .name-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .name { font-weight: 500; color: var(--ink); }
    .record-open { background: none; padding: 0; border: 0; font: inherit; text-align: left; }
    .record-open:hover { text-decoration: underline; }
    .record-open:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
    .role { font-size: 12px; color: var(--ink-3); }
    .bio {
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      overflow: hidden; color: var(--ink-2); font-size: 13.5px; line-height: 1.45;
      max-width: 540px;
    }
    .num { font-family: var(--f-mono); color: var(--ink-3); }
    .actions-col { width: 160px; text-align: right; white-space: nowrap; }
  `],
})
export class PeopleAdminComponent implements OnInit {
  private api = inject(AdminPeopleService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  people = signal<AdminPerson[]>([]);
  columns = ['name', 'bio', 'sortOrder', 'actions'];

  ngOnInit() { this.load(); }

  view(row: AdminPerson) {
    const data: AdminDetailsData = { title: row.name, fields: [{ label: 'Role / specialism', value: row.role }], messages: [{ label: 'Biography', value: row.bio }] };
    this.dialog.open(AdminDetailsDialogComponent, { data, width: '780px', maxWidth: '96vw', maxHeight: '92vh' });
  }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (data) => { this.people.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }

  openCreate() {
    const ref = this.dialog.open(PersonFormDialogComponent, { data: { person: null, save: (value: PersonInput) => this.api.create(value) }, width: '720px', maxWidth: '96vw' });
    ref.afterClosed().subscribe((value: PersonInput | undefined) => {
      if (!value) return;
      this.snack.open('Team member added', 'Dismiss', { duration: 2500 }); this.load();
    });
  }

  openEdit(row: AdminPerson) {
    const ref = this.dialog.open(PersonFormDialogComponent, { data: { person: row, save: (value: PersonInput) => this.api.update(row.id, value) }, width: '720px', maxWidth: '96vw' });
    ref.afterClosed().subscribe((value: PersonInput | undefined) => {
      if (!value) return;
      this.snack.open('Saved', 'Dismiss', { duration: 2500 }); this.load();
    });
  }

  confirmDelete(row: AdminPerson) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Remove this person?', message: `"${row.name}" will be removed from Our People.`, confirmLabel: 'Remove' },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.remove(row.id).subscribe({
        next: () => { this.snack.open('Removed', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}
