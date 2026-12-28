import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { finalize } from 'rxjs';

import { AdminCourseEnquiriesService, AdminCourseEnquiry } from './admin-course-enquiries.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-course-enquiries-admin',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatTooltipModule,
  ],
  template: `
    <header class="page-head">
      <div>
        <h1>Course enquiries</h1>
        <p>{{ enquiries().length }} {{ enquiries().length === 1 ? 'enquiry' : 'enquiries' }}</p>
      </div>
      <button mat-icon-button type="button" (click)="load()" [disabled]="loading()"
        matTooltip="Refresh enquiries" aria-label="Refresh enquiries">
        <mat-icon>refresh</mat-icon>
      </button>
    </header>

    @if (loadError()) {
      <div class="load-error" role="alert">
        <mat-icon>error_outline</mat-icon>
        <p>Course enquiries could not be loaded.</p>
        <button mat-button type="button" (click)="load()" [disabled]="loading()">Retry</button>
      </div>
    }

    <section class="inbox" aria-label="Course enquiries" [attr.aria-busy]="loading()">
      <div class="inbox-toolbar">
        <div class="search-field">
          <mat-icon aria-hidden="true">search</mat-icon>
          <input type="search" aria-label="Search course enquiries" placeholder="Search enquiries"
            [ngModel]="query()" (ngModelChange)="query.set($event)" />
          @if (query()) {
            <button mat-icon-button type="button" (click)="query.set('')"
              matTooltip="Clear search" aria-label="Clear search">
              <mat-icon>close</mat-icon>
            </button>
          }
        </div>
        <span class="result-count" role="status">
          {{ filtered().length }} of {{ enquiries().length }}
        </span>
      </div>

      <div class="progress-slot">
        @if (loading()) {
          <mat-progress-bar mode="indeterminate" aria-label="Loading enquiries"></mat-progress-bar>
        }
      </div>

      @if (selectedEnquiry(); as selected) {
        <div class="workspace">
          <section class="enquiry-list" aria-label="Enquiry list">
            <ul>
              @for (row of filtered(); track row.id) {
                <li>
                  <button class="enquiry-item" type="button" (click)="selectedId.set(row.id)"
                    [class.selected]="selected.id === row.id" [attr.aria-pressed]="selected.id === row.id"
                    [attr.aria-label]="'Read enquiry from ' + row.name + ' about ' + row.courseTitle"
                    aria-controls="enquiry-reader">
                    <span class="item-heading">
                      <span class="sender">{{ row.name }}</span>
                      <mat-icon aria-hidden="true">chevron_right</mat-icon>
                    </span>
                    <span class="item-course">{{ row.courseTitle }}</span>
                    <span class="item-preview">{{ row.message }}</span>
                    <time [attr.datetime]="row.createdAtUtc">{{ row.createdAtUtc | date:'d MMM y' }}</time>
                  </button>
                </li>
              }
            </ul>
          </section>

          <article class="reader" id="enquiry-reader" aria-labelledby="enquiry-sender">
            <header class="reader-heading">
              <div>
                <h2 id="enquiry-sender">{{ selected.name }}</h2>
                <p class="received">Received <time [attr.datetime]="selected.createdAtUtc">{{ selected.createdAtUtc | date:'d MMMM y, HH:mm' }}</time></p>
              </div>
              <button mat-icon-button type="button" (click)="confirmDelete(selected)"
                [disabled]="deletingId() !== null" matTooltip="Delete enquiry" aria-label="Delete enquiry">
                <mat-icon>delete_outline</mat-icon>
              </button>
            </header>

            <dl class="enquiry-details">
              <div class="course-detail">
                <dt>Course</dt>
                <dd>{{ selected.courseTitle }}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd class="contact-value">
                  <span>{{ selected.email }}</span>
                  <button mat-icon-button type="button" (click)="copy(selected.email, 'Email')"
                    matTooltip="Copy email" aria-label="Copy email address">
                    <mat-icon>content_copy</mat-icon>
                  </button>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd class="contact-value">
                  <span>{{ selected.phone || 'Not provided' }}</span>
                  @if (selected.phone) {
                    <button mat-icon-button type="button" (click)="copy(selected.phone, 'Phone number')"
                      matTooltip="Copy phone number" aria-label="Copy phone number">
                      <mat-icon>content_copy</mat-icon>
                    </button>
                  }
                </dd>
              </div>
            </dl>

            <section class="message-section" aria-labelledby="enquiry-message-title">
              <div class="message-heading">
                <h3 id="enquiry-message-title">Message</h3>
                <button mat-icon-button type="button" (click)="copy(selected.message, 'Message')"
                  [disabled]="!selected.message" matTooltip="Copy message" aria-label="Copy message">
                  <mat-icon>content_copy</mat-icon>
                </button>
              </div>
              <p class="message-body">{{ selected.message || 'No message provided.' }}</p>
            </section>
          </article>
        </div>
      } @else if (!loading() && !loadError()) {
        <div class="empty">
          <mat-icon>{{ query() ? 'search_off' : 'inbox' }}</mat-icon>
          <h2>{{ query() ? 'No enquiries found' : 'No course enquiries yet' }}</h2>
          @if (query()) {
            <button mat-button type="button" (click)="query.set('')">Clear search</button>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    :host { display: block; min-width: 0; color: var(--ink); letter-spacing: 0; }
    .page-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
    .page-head h1 { font-size: 28px; font-weight: 600; letter-spacing: 0; line-height: 1.25; margin: 0 0 6px; }
    .page-head p { color: var(--ink-2); margin: 0; font-size: 14px; }
    .inbox { min-width: 0; padding: 0; background: white; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
    .inbox-toolbar { display: flex; align-items: center; gap: 16px; padding: 16px; }
    .search-field { display: flex; align-items: center; flex: 1; min-width: 0; max-width: 440px; height: 44px; gap: 10px; padding: 0 12px; border: 1px solid var(--line); border-radius: 6px; }
    .search-field:focus-within { outline: 2px solid var(--primary); outline-offset: 2px; }
    .search-field > mat-icon { flex: 0 0 20px; width: 20px; height: 20px; font-size: 20px; color: var(--ink-2); }
    .search-field input { flex: 1; min-width: 0; width: 100%; height: 100%; border: 0; outline: 0; background: transparent; color: var(--ink); font: inherit; font-size: 14px; }
    .search-field input::-webkit-search-cancel-button { -webkit-appearance: none; }
    .search-field button { flex: 0 0 40px; margin-right: -10px; }
    .result-count { flex-shrink: 0; margin-left: auto; color: var(--ink-2); font-size: 13px; font-variant-numeric: tabular-nums; }
    .progress-slot { height: 4px; }
    .workspace { display: grid; grid-template-columns: minmax(240px, 31%) minmax(0, 1fr); border-top: 1px solid var(--line); min-height: 460px; }
    .enquiry-list { min-width: 0; max-height: 620px; padding: 0; overflow-y: auto; border-right: 1px solid var(--line); }
    .enquiry-list ul { list-style: none; padding: 0; margin: 0; }
    .enquiry-list li + li { border-top: 1px solid var(--line-2); }
    .enquiry-item { display: grid; gap: 8px; width: 100%; padding: 20px 18px; border: 0; border-left: 3px solid transparent; border-radius: 0; background: white; color: var(--ink); text-align: left; font: inherit; }
    .enquiry-item:hover { background: #f6f8fc; }
    .enquiry-item.selected { background: #edf2fc; border-left-color: var(--primary); }
    .enquiry-item:focus-visible { outline: 2px solid var(--primary); outline-offset: -3px; }
    .item-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .sender { min-width: 0; font-size: 14px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
    .item-heading mat-icon { flex-shrink: 0; width: 20px; height: 20px; font-size: 20px; color: var(--ink-2); }
    .item-course { font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
    .item-preview { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; color: var(--ink-2); font-size: 13px; line-height: 1.6; overflow-wrap: anywhere; }
    .enquiry-item time { color: var(--ink-2); font-size: 12px; }
    .reader { min-width: 0; padding: 28px 30px 36px; }
    .reader-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 26px; }
    .reader-heading > div { min-width: 0; }
    .reader-heading > button { flex-shrink: 0; color: #6b7280; }
    .reader h2 { margin: 0; font-size: 21px; font-weight: 600; line-height: 1.45; letter-spacing: 0; overflow-wrap: anywhere; }
    .received { margin: 7px 0 0; color: var(--ink-2); font-size: 13px; line-height: 1.6; }
    .enquiry-details { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 28px; margin: 0; padding-bottom: 26px; border-bottom: 1px solid var(--line); }
    .enquiry-details > div { min-width: 0; }
    .course-detail { grid-column: 1 / -1; }
    dt { margin-bottom: 6px; color: var(--ink-2); font-size: 13px; font-weight: 500; }
    dd { margin: 0; font-size: 15px; line-height: 1.65; overflow-wrap: anywhere; user-select: text; }
    .course-detail dd { font-size: 17px; font-weight: 500; }
    .contact-value { display: flex; align-items: flex-start; gap: 4px; }
    .contact-value > span { min-width: 0; flex: 1; padding-top: 6px; }
    .contact-value button { flex: 0 0 40px; }
    .contact-value mat-icon, .message-heading mat-icon { width: 18px; height: 18px; font-size: 18px; }
    .message-section { padding: 20px 0 0; }
    .message-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
    .message-heading h3 { font-size: 15px; font-weight: 600; letter-spacing: 0; }
    .message-body { margin: 0; max-width: 72ch; font-size: 16px; line-height: 1.8; white-space: pre-wrap; overflow-wrap: anywhere; text-wrap: auto; user-select: text; }
    .empty { display: grid; justify-items: center; align-content: center; gap: 14px; min-height: 300px; padding: 32px 20px; text-align: center; }
    .empty > mat-icon { width: 36px; height: 36px; font-size: 36px; color: var(--ink-2); }
    .empty h2 { font-size: 17px; font-weight: 500; letter-spacing: 0; }
    .load-error { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding: 10px 14px; background: #fff1f0; color: #8a2424; border-radius: 6px; }
    .load-error p { flex: 1; margin: 0; font-size: 14px; }
    .load-error > mat-icon { flex-shrink: 0; }
    @media (max-width: 1150px) {
      .workspace { grid-template-columns: minmax(0, 1fr); }
      .enquiry-list { max-height: 310px; border-right: 0; border-bottom: 1px solid var(--line); }
      .reader { padding: 24px; }
    }
    @media (max-width: 600px) {
      .page-head h1 { font-size: 24px; }
      .inbox-toolbar { padding: 12px; gap: 10px; }
      .enquiry-item { padding: 16px 14px; }
      .reader { padding: 20px 16px 28px; }
      .reader h2 { font-size: 19px; }
      .enquiry-details { grid-template-columns: minmax(0, 1fr); gap: 18px; }
      .message-body { font-size: 15px; line-height: 1.8; }
    }
  `],
})
export class CourseEnquiriesAdminComponent implements OnInit {
  private api = inject(AdminCourseEnquiriesService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private clipboard = inject(Clipboard);

  loading = signal(false);
  loadError = signal(false);
  deletingId = signal<string | null>(null);
  enquiries = signal<AdminCourseEnquiry[]>([]);
  query = signal('');
  selectedId = signal<string | null>(null);

  filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    if (!query) return this.enquiries();
    return this.enquiries().filter((row) =>
      [row.name, row.email, row.phone, row.courseTitle, row.message].join(' ').toLowerCase().includes(query),
    );
  });

  selectedEnquiry = computed(() => {
    const rows = this.filtered();
    return rows.find((row) => row.id === this.selectedId()) ?? rows[0] ?? null;
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.loadError.set(false);
    this.api.list().subscribe({
      next: (data) => { this.enquiries.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(true);
        this.snack.open('Failed to load: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 });
      },
    });
  }

  copy(value: string, label: string) {
    const copied = this.clipboard.copy(value);
    this.snack.open(copied ? label + ' copied' : 'Could not copy ' + label.toLowerCase(), 'Dismiss', { duration: 2500 });
  }

  confirmDelete(row: AdminCourseEnquiry) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete enquiry?', message: `Remove enquiry from ${row.name} (${row.email})?`, confirmLabel: 'Delete' },
      width: '440px',
    });
    ref.afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.deletingId.set(row.id);
      this.api.remove(row.id).pipe(finalize(() => this.deletingId.set(null))).subscribe({
        next: () => {
          const rows = this.filtered();
          const index = rows.findIndex((item) => item.id === row.id);
          const next = rows[index + 1] ?? rows[index - 1];
          this.enquiries.update((items) => items.filter((item) => item.id !== row.id));
          this.selectedId.set(next?.id ?? null);
          this.snack.open('Enquiry deleted', 'Dismiss', { duration: 2500 });
        },
        error: (err) => this.snack.open('Failed: ' + (err?.error?.message || err.message), 'Dismiss', { duration: 4000 }),
      });
    });
  }
}
