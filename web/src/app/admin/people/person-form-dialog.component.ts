import { Component, Inject, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AdminPerson, PersonInput } from './admin-people.service';
import { Observable } from 'rxjs';
import { AdminDialogSave, AdminSaveErrorComponent } from '../shared/admin-dialog-save';

export interface PersonDialogData {
  person: AdminPerson | null;
  save: (value: PersonInput) => Observable<unknown>;
}

const MAX_WIDTH = 800;
const JPEG_QUALITY = 0.85;
const MAX_INPUT_BYTES = 10 * 1024 * 1024;

@Component({
  selector: 'app-person-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    AdminSaveErrorComponent,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.person ? 'Edit team member' : 'New team member' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <app-admin-save-error [message]="submission.error()" />
        <div class="grid">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Name</mat-label>
            <input matInput formControlName="name" required />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Role / Specialism</mat-label>
            <input matInput formControlName="role" />
            <mat-hint>e.g. "Director of Executive Education" or "Cybersecurity Lead"</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Bio</mat-label>
            <textarea matInput rows="4" formControlName="bio" required></textarea>
            <mat-hint>A short, on-brand bio (2–4 sentences).</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Sort order</mat-label>
            <input matInput type="number" min="0" step="1" formControlName="sortOrder" />
            <mat-hint>Lower numbers appear first.</mat-hint>
          </mat-form-field>

          <div class="full image-block">
            <span class="lbl">Photo</span>
            <p class="hint">Square headshots look best. JPG / PNG / WebP — auto-resized to {{ MAX_WIDTH }}px wide.</p>
            <div class="image-row">
              <div class="image-preview" [class.empty]="!imageUrl()">
                @if (imageUrl()) {
                  <img [src]="imageUrl()" alt="Photo preview" />
                } @else {
                  <mat-icon>person</mat-icon>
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
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()" [disabled]="submission.saving()">Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || processing() || submission.saving()">
          {{ submission.saving() ? 'Saving...' : (data.person ? 'Save changes' : 'Create') }}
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
    @media (max-width: 640px) {
      mat-dialog-content { min-width: 0; }
      .grid { grid-template-columns: 1fr; }
      .half { grid-column: 1 / -1; }
    }

    .image-block { display: grid; gap: 6px; padding: 6px 0 2px; }
    .image-block .lbl { font-size: 13px; color: var(--ink-2); font-weight: 500; }
    .image-block .hint { font-size: 12px; color: var(--ink-3); margin: 0 0 8px; line-height: 1.45; }
    .image-row { display: grid; grid-template-columns: 120px 1fr; gap: 14px; align-items: start; }
    .image-preview {
      width: 120px; height: 120px;
      border-radius: 12px; overflow: hidden;
      background: var(--bg-2); border: 1px solid var(--line);
      display: grid; place-items: center;
    }
    .image-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .image-preview.empty mat-icon { font-size: 36px; width: 36px; height: 36px; color: var(--ink-4); }
    .image-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .image-actions button mat-icon { margin-right: 4px; font-size: 18px; }
  `],
})
export class PersonFormDialogComponent {
  form;
  submission: AdminDialogSave<PersonInput>;
  readonly MAX_WIDTH = MAX_WIDTH;

  private snack = inject(MatSnackBar);

  imageUrl = signal<string | null>(null);
  processing = signal(false);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: PersonDialogData,
    public dialogRef: MatDialogRef<PersonFormDialogComponent, PersonInput | undefined>,
    private fb: FormBuilder,
  ) {
    this.submission = new AdminDialogSave(dialogRef);
    const p = data.person;
    this.form = this.fb.nonNullable.group({
      name: [p?.name ?? '', [Validators.required, Validators.maxLength(160)]],
      role: [p?.role ?? '', [Validators.maxLength(180)]],
      bio: [p?.bio ?? '', [Validators.required, Validators.maxLength(2000)]],
      sortOrder: [p?.sortOrder ?? 0, [Validators.min(0)]],
    });
    this.imageUrl.set(p?.imageUrl ?? null);
  }

  async onFile(ev: Event) {
    if (this.submission.saving()) return;
    const file = (ev.target as HTMLInputElement).files?.[0];
    (ev.target as HTMLInputElement).value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.snack.open('Please choose an image file.', 'Dismiss', { duration: 4000 });
      return;
    }
    if (file.size > MAX_INPUT_BYTES) {
      this.snack.open('Image is larger than 10MB.', 'Dismiss', { duration: 4000 });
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
      sortOrder: Number(raw.sortOrder),
      imageUrl: this.imageUrl(),
    }, this.data.save, this.form);
  }
}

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
