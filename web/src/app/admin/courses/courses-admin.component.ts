import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminCoursesService, AdminCourse, CourseInput } from './admin-courses.service';
import { CourseFormDialogComponent } from './course-form-dialog.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-courses-admin',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Courses</h1>
        <p>Create, edit and remove courses shown across the public site.</p>
      </div>
      <button mat-flat-button color="primary" (click)="openCreate()">
        <mat-icon>add</mat-icon>
        New course
      </button>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @if (!loading() && courses().length === 0) {
      <div class="empty">
        <mat-icon>inbox</mat-icon>
        <p>No courses yet. Click <b>New course</b> to add the first one.</p>
      </div>
    } @else if (courses().length) {
      <div class="card">
        <table mat-table [dataSource]="courses()">
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Title</th>
            <td mat-cell *matCellDef="let row">
              <div class="title-cell">
                @if (row.imageUrl) {
                  <img class="row-thumb" [src]="row.imageUrl" alt="" />
                } @else {
                  <div class="row-thumb row-thumb-empty"><mat-icon>image</mat-icon></div>
                }
                <div class="title-text">
                  <span class="title">{{ row.title }}</span>
                  <span class="slug">/{{ row.slug }}</span>
                </div>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef>Category</th>
            <td mat-cell *matCellDef="let row">
              <span class="pill">{{ row.category }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef>Price</th>
            <td mat-cell *matCellDef="let row">{{ row.price | currency:'GBP':'symbol':'1.0-0' }}</td>
          </ng-container>

          <ng-container matColumnDef="duration">
            <th mat-header-cell *matHeaderCellDef>Hours</th>
            <td mat-cell *matCellDef="let row">{{ row.durationHours }}</td>
          </ng-container>

          <ng-container matColumnDef="featured">
            <th mat-header-cell *matHeaderCellDef>Featured</th>
            <td mat-cell *matCellDef="let row">
              @if (row.isFeatured) {
                <span class="pill pill-featured">★ Featured</span>
              } @else {
                <span class="muted">—</span>
              }
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col"></th>
            <td mat-cell *matCellDef="let row" class="actions-col">
              <button mat-icon-button (click)="openEdit(row)" aria-label="Edit">
                <mat-icon>edit</mat-icon>
              </button>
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
    .page-head {
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px; margin-bottom: 24px;
    }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; }
    button[mat-flat-button] mat-icon { margin-right: 4px; }
    .empty {
      background: white;
      border: 1px dashed var(--line);
      border-radius: 14px;
      padding: 56px;
      text-align: center;
      color: var(--ink-3);
    }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--ink-3); margin-bottom: 8px; }
    .card {
      background: white;
      border: 1px solid var(--line);
      border-radius: 14px;
      overflow: hidden;
      margin-top: 16px;
    }
    table { width: 100%; }
    .title-cell { display: flex; align-items: center; gap: 14px; }
    .title-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .title-cell .title { font-weight: 500; color: var(--ink); }
    .title-cell .slug { font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .row-thumb {
      width: 56px; height: 40px; border-radius: 6px;
      object-fit: cover; background: var(--bg-2);
      border: 1px solid var(--line); flex-shrink: 0;
      display: block;
    }
    .row-thumb-empty {
      display: grid; place-items: center; color: var(--ink-4);
    }
    .row-thumb-empty mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .pill { font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; background: var(--bg-2); color: var(--ink-2); padding: 4px 10px; border-radius: 999px; }
    .pill-featured { background: color-mix(in oklab, var(--gold) 22%, white); color: var(--gold-deep); }
    .muted { color: var(--ink-3); }
    .actions-col { width: 110px; text-align: right; }
  `],
})
export class CoursesAdminComponent implements OnInit {
  private api = inject(AdminCoursesService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  courses = signal<AdminCourse[]>([]);
  columns = ['title', 'category', 'price', 'duration', 'featured', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (data) => { this.courses.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }

  openCreate() {
    const ref = this.dialog.open(CourseFormDialogComponent, {
      data: { course: null },
      width: '760px',
    });
    ref.afterClosed().subscribe((value: CourseInput | undefined) => {
      if (!value) return;
      this.api.create(value).subscribe({
        next: () => { this.snack.open('Course created', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }

  openEdit(row: AdminCourse) {
    const ref = this.dialog.open(CourseFormDialogComponent, {
      data: { course: row },
      width: '760px',
    });
    ref.afterClosed().subscribe((value: CourseInput | undefined) => {
      if (!value) return;
      this.api.update(row.id, value).subscribe({
        next: () => { this.snack.open('Course saved', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }

  confirmDelete(row: AdminCourse) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete course?',
        message: `"${row.title}" will be removed. This cannot be undone.`,
        confirmLabel: 'Delete',
      },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.api.remove(row.id).subscribe({
        next: () => { this.snack.open('Course deleted', 'Dismiss', { duration: 2500 }); this.load(); },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}
