import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { QuillModule } from 'ngx-quill';

import { AdminCourse, CourseInput } from './admin-courses.service';
import { AdminCategoriesService, AdminCategory } from '../categories/admin-categories.service';
import { Observable } from 'rxjs';
import { AdminDialogSave, AdminSaveErrorComponent } from '../shared/admin-dialog-save';

export interface CourseDialogData {
  course: AdminCourse | null;
  save: (value: CourseInput) => Observable<unknown>;
}

const MAX_WIDTH = 1200;
const JPEG_QUALITY = 0.85;
const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10MB raw upload limit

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
    QuillModule,
    AdminSaveErrorComponent,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.course ? 'Edit course' : 'New course' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <app-admin-save-error [message]="submission.error()" />
        <div class="grid">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title" required maxlength="160" />
            <mat-error>Enter a title of up to 160 characters.</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Slug</mat-label>
            <input matInput formControlName="slug" (blur)="onSlugBlur()" required maxlength="180" />
            <mat-error>Enter a slug of up to 180 characters.</mat-error>
            <mat-hint>URL-friendly, e.g. applied-gen-ai. Auto-filled from the title.</mat-hint>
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
            <mat-label>Tagline (shown on the card)</mat-label>
            <textarea matInput rows="2" formControlName="tagline" maxlength="320"></textarea>
            <mat-hint align="end">{{ form.controls.tagline.value?.length || 0 }} / 320 · aim for ~30 words</mat-hint>
          </mat-form-field>

          <div class="full description-block">
            <span class="lbl">Description (shown on the course detail page)</span>
            <p class="hint">The full, rich-text description. Press Enter for a new paragraph; use the toolbar for headings, bold, italic, lists, links, etc.</p>
            <quill-editor
              class="quill"
              formControlName="summary"
              [styles]="{ 'min-height': '180px' }"
            ></quill-editor>
          </div>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Price (GBP)</mat-label>
            <input matInput type="number" min="0" step="1" formControlName="price" required />
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Duration (hours)</mat-label>
            <input matInput type="number" min="0" step="1" formControlName="durationHours" required />
          </mat-form-field>

          <div class="full image-block">
            <span class="lbl">Course image</span>
            <p class="hint">Replaces the letter glyph on course cards. JPG / PNG / WebP — auto-resized to {{ MAX_WIDTH }}px wide. Recommended: a clean landscape photo.</p>
            <div class="image-row">
              <div class="image-preview" [class.empty]="!imageUrl()">
                @if (imageUrl()) {
                  <img [src]="imageUrl()" alt="Course image preview" />
                } @else {
                  <mat-icon>image</mat-icon>
                }
              </div>
              <div class="image-actions">
                <button mat-stroked-button type="button" (click)="fileInput.click()" [disabled]="processing()">
                  <mat-icon>upload</mat-icon>
                  {{ processing() ? 'Processing…' : (imageUrl() ? 'Replace' : 'Upload') }}
                </button>
                @if (imageUrl()) {
                  <button mat-stroked-button color="warn" type="button" (click)="clearImage()">
                    <mat-icon>delete</mat-icon> Remove
                  </button>
                }
              </div>
              <input #fileInput type="file" accept="image/*" (change)="onFile($event)" hidden />
            </div>
          </div>

          <mat-slide-toggle formControlName="isFeatured" class="full toggle">
            Featured on homepage
          </mat-slide-toggle>

          <mat-slide-toggle formControlName="showPrice" class="full toggle">
            Show price on public site
          </mat-slide-toggle>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()" [disabled]="submission.saving()">Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || processing() || submission.saving()">
          {{ submission.saving() ? 'Saving...' : (data.course ? 'Save changes' : 'Create') }}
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

    .image-block { display: grid; gap: 6px; padding: 6px 0 2px; }
    .image-block .lbl { font-size: 13px; color: var(--ink-2); font-weight: 500; }
    .image-block .hint { font-size: 12px; color: var(--ink-3); margin: 0 0 8px; line-height: 1.45; }
    .image-row {
      display: grid; grid-template-columns: 160px 1fr;
      gap: 14px; align-items: start;
    }
    .image-preview {
      width: 160px; height: 100px;
      border-radius: 10px; overflow: hidden;
      background: var(--bg-2); border: 1px solid var(--line);
      display: grid; place-items: center;
    }
    .image-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .image-preview.empty mat-icon { font-size: 32px; width: 32px; height: 32px; color: var(--ink-4); }
    .image-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .image-actions button mat-icon { margin-right: 4px; font-size: 18px; }

    .description-block { display: grid; gap: 6px; padding: 6px 0 2px; }
    .description-block .lbl { font-size: 13px; color: var(--ink-2); font-weight: 500; }
    .description-block .hint { font-size: 12px; color: var(--ink-3); margin: 0 0 8px; line-height: 1.45; }
    :host ::ng-deep .ql-toolbar.ql-snow {
      border: 1px solid var(--line); border-radius: 9px 9px 0 0; background: var(--bg);
    }
    :host ::ng-deep .ql-container.ql-snow {
      border: 1px solid var(--line); border-top: 0; border-radius: 0 0 9px 9px;
      font: inherit; font-size: 14px; background: white; color: var(--ink);
    }
    :host ::ng-deep .ql-editor { min-height: 160px; line-height: 1.55; }
    :host ::ng-deep .ql-editor.ql-blank::before { color: var(--ink-3); font-style: normal; }
  `],
})
export class CourseFormDialogComponent implements OnInit {
  form;
  submission: AdminDialogSave<CourseInput>;
  readonly MAX_WIDTH = MAX_WIDTH;

  private categoriesApi = inject(AdminCategoriesService);
  private snack = inject(MatSnackBar);
  categories = signal<AdminCategory[]>([]);

  imageUrl = signal<string | null>(null);
  processing = signal(false);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: CourseDialogData,
    public dialogRef: MatDialogRef<CourseFormDialogComponent, CourseInput | undefined>,
    private fb: FormBuilder,
  ) {
    this.submission = new AdminDialogSave(dialogRef);
    const c = data.course;
    this.form = this.fb.nonNullable.group({
      title: [c?.title ?? '', [Validators.required, Validators.maxLength(160)]],
      slug: [c?.slug ?? '', [Validators.required, Validators.maxLength(180)]],
      tagline: [c?.tagline ?? '', [Validators.maxLength(320)]],
      summary: [c?.summary ?? '', [Validators.required]],
      category: [c?.category ?? '', [Validators.required, Validators.maxLength(120)]],
      price: [c?.price ?? 0, [Validators.required, Validators.min(0), Validators.max(99999999.99)]],
      durationHours: [c?.durationHours ?? 0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
      isFeatured: [c?.isFeatured ?? false],
      showPrice: [c?.showPrice ?? true],
    });
    this.imageUrl.set(c?.imageUrl ?? null);

    // Auto-suggest a URL-safe slug from the title — only while the slug is
    // empty (so we never overwrite something the admin already typed).
    this.form.controls.title.valueChanges.subscribe((title) => {
      if (!this.form.controls.slug.value || this.form.controls.slug.value.trim() === '') {
        const suggested = slugify(title);
        if (suggested) this.form.controls.slug.setValue(suggested, { emitEvent: false });
      }
    });
  }

  ngOnInit() {
    this.categoriesApi.list().subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => this.categories.set([]),
    });
  }

  onSlugBlur() {
    const slug = this.form.controls.slug.value;
    if (slug) this.form.controls.slug.setValue(slugify(slug));
  }

  async onFile(ev: Event) {
    if (this.submission.saving()) return;
    const file = (ev.target as HTMLInputElement).files?.[0];
    (ev.target as HTMLInputElement).value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.snack.open('Please choose an image file (JPG, PNG or WebP).', 'Dismiss', { duration: 4000 });
      return;
    }
    if (file.size > MAX_INPUT_BYTES) {
      this.snack.open('Image is larger than 10MB. Please pick a smaller file.', 'Dismiss', { duration: 4000 });
      return;
    }

    this.processing.set(true);
    try {
      const dataUrl = await resizeImage(file, MAX_WIDTH, JPEG_QUALITY);
      this.imageUrl.set(dataUrl);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Could not read image.';
      this.snack.open('Image failed: ' + message, 'Dismiss', { duration: 4000 });
    } finally {
      this.processing.set(false);
    }
  }

  clearImage() {
    if (this.submission.saving()) return;
    this.imageUrl.set(null);
  }

  save() {
    if (this.form.invalid || this.processing() || this.submission.saving()) return;
    const raw = this.form.getRawValue();
    this.submission.run({
      ...raw,
      price: Number(raw.price),
      durationHours: Number(raw.durationHours),
      imageUrl: this.imageUrl(),
    }, this.data.save, this.form);
  }
}

/** Resize an image file to a max width, encode as JPEG, return data URL. */
async function resizeImage(file: File, maxWidth: number, quality: number): Promise<string> {
  const originalUrl = await readAsDataUrl(file);
  const img = await loadImage(originalUrl);

  const ratio = Math.min(1, maxWidth / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * ratio));
  const h = Math.max(1, Math.round(img.naturalHeight * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  return canvas.toDataURL('image/jpeg', quality);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image.'));
    img.src = src;
  });
}

/** Convert any string into a URL-safe slug (lowercase, hyphens, no punctuation). */
function slugify(value: string | null | undefined): string {
  return (value ?? '')
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')   // strip accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')         // any run of non-alphanumerics → single hyphen
    .replace(/^-+|-+$/g, '');             // trim leading/trailing hyphens
}
