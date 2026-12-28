import { Component, Inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { AdminCategory, CategoryInput } from './admin-categories.service';
import { Observable } from 'rxjs';
import { AdminDialogSave, AdminSaveErrorComponent } from '../shared/admin-dialog-save';

export interface CategoryDialogData {
  category: AdminCategory | null;
  save: (value: CategoryInput) => Observable<unknown>;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Component({
  selector: 'app-category-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    AdminSaveErrorComponent,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.category ? 'Edit category' : 'New category' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <app-admin-save-error [message]="submission.error()" />
        <div class="grid">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Name</mat-label>
            <input matInput formControlName="name" required (blur)="autoSlug()" />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Slug</mat-label>
            <input matInput formControlName="slug" required />
            <mat-hint>URL-friendly, used for filtering. e.g. ai-and-data</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Description</mat-label>
            <textarea matInput rows="3" formControlName="description"></textarea>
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
          {{ submission.saving() ? 'Saving...' : (data.category ? 'Save changes' : 'Create') }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    mat-dialog-content { min-width: 480px; max-width: 640px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; padding-top: 8px; }
    .full { grid-column: 1 / -1; width: 100%; }
    .half { grid-column: span 1; width: 100%; }
    @media (max-width: 560px) { mat-dialog-content { min-width: 0; } .grid { grid-template-columns: 1fr; } }
  `],
})
export class CategoryFormDialogComponent {
  form;
  submission: AdminDialogSave<CategoryInput>;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: CategoryDialogData,
    public dialogRef: MatDialogRef<CategoryFormDialogComponent, CategoryInput | undefined>,
    private fb: FormBuilder,
  ) {
    this.submission = new AdminDialogSave(dialogRef);
    const c = data.category;
    this.form = this.fb.nonNullable.group({
      name: [c?.name ?? '', [Validators.required, Validators.maxLength(120)]],
      slug: [c?.slug ?? '', [Validators.required, Validators.maxLength(140)]],
      description: [c?.description ?? '', [Validators.maxLength(600)]],
      sortOrder: [c?.sortOrder ?? 0, [Validators.required, Validators.min(0)]],
    });
  }

  autoSlug() {
    const slug = this.form.controls.slug;
    if (!slug.value?.trim()) {
      slug.setValue(slugify(this.form.controls.name.value));
    }
  }

  save() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    this.submission.run({ ...raw, sortOrder: Number(raw.sortOrder) }, this.data.save, this.form);
  }
}
