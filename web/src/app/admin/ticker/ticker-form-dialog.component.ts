import { Component, Inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { TickerItem, TickerInput } from './admin-ticker.service';
import { Observable } from 'rxjs';
import { AdminDialogSave, AdminSaveErrorComponent } from '../shared/admin-dialog-save';

export interface TickerDialogData {
  item: TickerItem | null;
  save: (value: TickerInput) => Observable<unknown>;
}

@Component({
  selector: 'app-ticker-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, AdminSaveErrorComponent],
  template: `
    <h2 mat-dialog-title>{{ data.item ? 'Edit tagline' : 'New tagline' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <app-admin-save-error [message]="submission.error()" />
        <div class="grid">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Tagline text</mat-label>
            <input matInput formControlName="text" required maxlength="200" />
            <mat-hint>Shown in the scrolling strip at the top of the public site.</mat-hint>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Sort order</mat-label>
            <input matInput type="number" min="0" step="1" formControlName="sortOrder" />
          </mat-form-field>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()" [disabled]="submission.saving()">Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || submission.saving()">
          {{ submission.saving() ? 'Saving...' : (data.item ? 'Save changes' : 'Create') }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    mat-dialog-content { min-width: 480px; max-width: 620px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; padding-top: 8px; }
    .full { grid-column: 1 / -1; width: 100%; }
    .half { grid-column: span 1; width: 100%; }
    @media (max-width: 560px) { mat-dialog-content { min-width: 0; } .grid { grid-template-columns: 1fr; } }
  `],
})
export class TickerFormDialogComponent {
  form;
  submission: AdminDialogSave<TickerInput>;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: TickerDialogData,
    public dialogRef: MatDialogRef<TickerFormDialogComponent, TickerInput | undefined>,
    private fb: FormBuilder,
  ) {
    this.submission = new AdminDialogSave(dialogRef);
    const t = data.item;
    this.form = this.fb.nonNullable.group({
      text: [t?.text ?? '', [Validators.required, Validators.maxLength(200)]],
      sortOrder: [t?.sortOrder ?? 0, [Validators.required, Validators.min(0)]],
    });
  }

  save() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    this.submission.run({ ...raw, sortOrder: Number(raw.sortOrder) }, this.data.save, this.form);
  }
}
