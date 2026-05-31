import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

import { AdminCourse, CourseInput } from './admin-courses.service';
import { AdminCategoriesService, AdminCategory } from '../categories/admin-categories.service';

export interface CourseDialogData {
  course: AdminCourse | null;
}

@Component({
  selector: 'app-course-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatSelectModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.course ? 'Edit course' : 'New course' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <div class="grid">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title" required />
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Slug</mat-label>
            <input matInput formControlName="slug" required />
            <mat-hint>URL-friendly, e.g. applied-gen-ai</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Category</mat-label>
            <mat-select formControlName="category" required>
              @for (cat of categories(); track cat.id) {
                <mat-option [value]="cat.name">{{ cat.name }}</mat-option>
              }
            </mat-select>
            @if (categories().length === 0) {
              <mat-hint>No categories yet — create one under Categories first.</mat-hint>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Summary</mat-label>
            <textarea matInput rows="3" formControlName="summary" required></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Price (GBP)</mat-label>
            <input matInput type="number" min="0" step="1" formControlName="price" required />
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Duration (hours)</mat-label>
            <input matInput type="number" min="0" step="1" formControlName="durationHours" required />
          </mat-form-field>

          <mat-slide-toggle formControlName="isFeatured" class="full toggle">
            Featured on homepage
          </mat-slide-toggle>

          <mat-slide-toggle formControlName="showPrice" class="full toggle">
            Show price on public site
          </mat-slide-toggle>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()">Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
          {{ data.course ? 'Save changes' : 'Create' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    :host { display: block; }
    mat-dialog-content { min-width: 520px; max-width: 720px; max-height: 70vh; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; padding-top: 8px; }
    .full { grid-column: 1 / -1; width: 100%; }
    .half { grid-column: span 1; width: 100%; }
    .toggle { display: block; padding: 8px 0 4px; }
    @media (max-width: 640px) {
      mat-dialog-content { min-width: 0; }
      .grid { grid-template-columns: 1fr; }
      .half { grid-column: 1 / -1; }
    }
  `],
})
export class CourseFormDialogComponent implements OnInit {
  form;
  private categoriesApi = inject(AdminCategoriesService);
  categories = signal<AdminCategory[]>([]);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: CourseDialogData,
    public dialogRef: MatDialogRef<CourseFormDialogComponent, CourseInput | undefined>,
    private fb: FormBuilder,
  ) {
    const c = data.course;
    this.form = this.fb.nonNullable.group({
      title: [c?.title ?? '', [Validators.required, Validators.maxLength(220)]],
      slug: [c?.slug ?? '', [Validators.required, Validators.maxLength(220)]],
      summary: [c?.summary ?? '', [Validators.required, Validators.maxLength(2000)]],
      category: [c?.category ?? '', [Validators.required, Validators.maxLength(120)]],
      price: [c?.price ?? 0, [Validators.required, Validators.min(0)]],
      durationHours: [c?.durationHours ?? 0, [Validators.required, Validators.min(0)]],
      isFeatured: [c?.isFeatured ?? false],
      showPrice: [c?.showPrice ?? true],
    });
  }

  ngOnInit() {
    this.categoriesApi.list().subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => this.categories.set([]),
    });
  }

  save() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    this.dialogRef.close({
      ...raw,
      price: Number(raw.price),
      durationHours: Number(raw.durationHours),
    });
  }
}
