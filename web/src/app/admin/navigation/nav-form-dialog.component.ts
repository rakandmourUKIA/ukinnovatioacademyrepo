import { Component, Inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { AdminNavItem, NavItemInput, NavLocation } from './admin-nav.service';
import { Observable } from 'rxjs';
import { AdminDialogSave, AdminSaveErrorComponent } from '../shared/admin-dialog-save';

export interface NavDialogData {
  save: (value: NavItemInput) => Observable<unknown>;
  item: AdminNavItem | null;
  /** Which menu a new item is added to. */
  defaultLocation: NavLocation;
  /** Footer column headings already in use, offered as a hint. */
  groups: string[];
  /** Existing site destinations, to fill the link without typing a path. */
  destinations: { label: string; path: string }[];
  /** Starting values for a new link — used by "Add to menu" on Site pages. */
  prefill?: { label: string; path: string };
}

@Component({
  selector: 'app-nav-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSlideToggleModule,
    AdminSaveErrorComponent,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.item ? 'Edit menu link' : 'New menu link' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <app-admin-save-error [message]="submission.error()" />
        <div class="grid">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Menu label</mat-label>
            <input matInput formControlName="label" required maxlength="80" />
            <mat-hint>The wording visitors see.</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half">
            <mat-label>Menu</mat-label>
            <mat-select formControlName="location">
              <mat-option value="header">Header (top menu bar)</mat-option>
              <mat-option value="footer">Footer</mat-option>
            </mat-select>
          </mat-form-field>

          @if (data.destinations.length) {
            <mat-form-field appearance="outline" class="full">
              <mat-label>Pick a page</mat-label>
              <mat-select [value]="null" (selectionChange)="useDestination($event.value)">
                @for (d of data.destinations; track d.path) {
                  <mat-option [value]="d.path">{{ d.label }} — {{ d.path }}</mat-option>
                }
              </mat-select>
              <mat-hint>Optional shortcut — fills the link below.</mat-hint>
            </mat-form-field>
          }

          <mat-form-field appearance="outline" class="full">
            <mat-label>Link</mat-label>
            <input matInput formControlName="path" required maxlength="300" placeholder="/p/my-new-page" />
            <mat-hint>A site path like /p/my-new-page, a full https:// address, or # for a placeholder.</mat-hint>
          </mat-form-field>

          @if (form.controls.location.value === 'footer') {
            <mat-form-field appearance="outline" class="full">
              <mat-label>Footer column</mat-label>
              <input matInput formControlName="group" maxlength="80" placeholder="Learn" />
              <mat-hint>
                @if (data.groups.length) {
                  Existing columns: {{ data.groups.join(' · ') }}. Type one to add the link to it, or a new name to start a column.
                } @else {
                  The heading this link sits under.
                }
              </mat-hint>
            </mat-form-field>
          }

          <div class="toggles full">
            <mat-slide-toggle formControlName="isVisible">Visible on the site</mat-slide-toggle>
            <mat-slide-toggle formControlName="opensInNewTab">Open in a new tab</mat-slide-toggle>
          </div>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()" [disabled]="submission.saving()">Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || submission.saving()">
          {{ submission.saving() ? 'Saving...' : (data.item ? 'Save changes' : 'Add to menu') }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    mat-dialog-content { min-width: 520px; max-width: 660px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; padding-top: 8px; }
    .full { grid-column: 1 / -1; width: 100%; }
    .half { grid-column: span 1; width: 100%; }
    .toggles { display: flex; gap: 28px; flex-wrap: wrap; padding: 4px 0 8px; }
    @media (max-width: 600px) { mat-dialog-content { min-width: 0; } .grid { grid-template-columns: 1fr; } }
  `],
})
export class NavFormDialogComponent {
  form;
  submission: AdminDialogSave<NavItemInput>;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: NavDialogData,
    public dialogRef: MatDialogRef<NavFormDialogComponent, NavItemInput | undefined>,
    private fb: FormBuilder,
  ) {
    this.submission = new AdminDialogSave(dialogRef);
    const item = data.item;
    this.form = this.fb.nonNullable.group({
      label: [item?.label ?? data.prefill?.label ?? '', [Validators.required, Validators.maxLength(80)]],
      path: [item?.path ?? data.prefill?.path ?? '', [Validators.required, Validators.maxLength(300)]],
      location: [item?.location ?? data.defaultLocation],
      group: [item?.group ?? '', [Validators.maxLength(80)]],
      isVisible: [item?.isVisible ?? true],
      opensInNewTab: [item?.opensInNewTab ?? false],
    });
  }

  useDestination(path: string) {
    if (this.submission.saving()) return;
    this.form.controls.path.setValue(path);
    // Label follows the destination only while it's still blank, so an edited
    // label is never clobbered.
    if (!this.form.controls.label.value.trim()) {
      const match = this.data.destinations.find((d) => d.path === path);
      if (match) this.form.controls.label.setValue(match.label);
    }
  }

  save() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    this.submission.run({
      label: raw.label.trim(),
      path: raw.path.trim(),
      location: raw.location as NavLocation,
      group: raw.location === 'footer' && raw.group.trim() ? raw.group.trim() : null,
      isVisible: raw.isVisible,
      opensInNewTab: raw.opensInNewTab,
    }, this.data.save, this.form);
  }
}
