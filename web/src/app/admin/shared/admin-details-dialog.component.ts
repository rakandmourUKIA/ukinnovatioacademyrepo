import { Component, Inject, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Clipboard } from '@angular/cdk/clipboard';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface AdminDetailsData {
  title: string;
  fields: { label: string; value: string | null | undefined; copy?: boolean; date?: boolean }[];
  messages: { label: string; value: string | null | undefined }[];
}

@Component({
  selector: 'app-admin-details-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <header>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <button mat-icon-button mat-dialog-close type="button" aria-label="Close details" matTooltip="Close"><mat-icon>close</mat-icon></button>
    </header>
    <mat-dialog-content>
      <dl>
        @for (field of data.fields; track field.label) {
          <div>
            <dt>{{ field.label }}</dt>
            <dd>
              <span>{{ field.value ? (field.date ? (field.value | date:'d MMMM y, HH:mm') : field.value) : 'Not provided' }}</span>
              @if (field.copy && field.value) {
                <button mat-icon-button type="button" (click)="copy(field.value)" [attr.aria-label]="'Copy ' + field.label" [matTooltip]="'Copy ' + field.label"><mat-icon>content_copy</mat-icon></button>
              }
            </dd>
          </div>
        }
      </dl>
      @for (message of data.messages; track message.label) {
        @if (message.value) {
          <section>
            <div class="message-head"><h3>{{ message.label }}</h3><button mat-icon-button type="button" (click)="copy(message.value)" [attr.aria-label]="'Copy ' + message.label" [matTooltip]="'Copy ' + message.label"><mat-icon>content_copy</mat-icon></button></div>
            <p>{{ message.value }}</p>
          </section>
        }
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end"><button mat-button mat-dialog-close type="button">Close</button></mat-dialog-actions>
  `,
  styles: [`
    :host { display: block; min-width: 0; }
    header { display: flex; align-items: flex-start; gap: 12px; padding-right: 12px; }
    h2 { flex: 1; min-width: 0; font-size: 22px; line-height: 1.4; letter-spacing: 0; overflow-wrap: anywhere; }
    header > button { flex-shrink: 0; margin-top: 12px; }
    mat-dialog-content { min-width: 0; max-height: 70vh; }
    dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 28px; margin: 0 0 24px; }
    dl > div { min-width: 0; }
    dt { color: #505a6b; font-size: 13px; margin-bottom: 6px; }
    dd { display: flex; align-items: flex-start; gap: 8px; margin: 0; color: var(--ink); font-size: 15px; line-height: 1.7; }
    dd > span { flex: 1; min-width: 0; overflow-wrap: anywhere; padding-top: 6px; user-select: text; }
    dd button { flex-shrink: 0; }
    section { padding: 18px 0 0; margin-top: 18px; border-top: 1px solid var(--line); }
    .message-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    h3 { font-size: 15px; font-weight: 600; letter-spacing: 0; }
    p { margin: 10px 0 0; font-size: 16px; line-height: 1.8; white-space: pre-wrap; overflow-wrap: anywhere; text-wrap: auto; user-select: text; }
    mat-icon { width: 18px; height: 18px; font-size: 18px; }
    @media (max-width: 600px) { dl { grid-template-columns: minmax(0, 1fr); gap: 14px; } h2 { font-size: 20px; } }
  `],
})
export class AdminDetailsDialogComponent {
  private clipboard = inject(Clipboard);
  private snack = inject(MatSnackBar);
  constructor(@Inject(MAT_DIALOG_DATA) public data: AdminDetailsData) {}
  copy(value: string) {
    this.snack.open(this.clipboard.copy(value) ? 'Copied' : 'Could not copy', 'Dismiss', { duration: 2000 });
  }
}
