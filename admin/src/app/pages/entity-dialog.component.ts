import { Component, Inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';

import { EntityConfig, FieldConfig } from '../core/entity-configs';

export interface EntityDialogData {
  config: EntityConfig;
  item: Record<string, any> | null; // null for create
}

@Component({
  selector: 'app-entity-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>
      {{ data.item ? 'Edit ' : 'Create ' }}{{ data.config.label.toLowerCase().replace(/s$/, '') }}
    </h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <div class="grid">
          @for (f of data.config.fields; track f.name) {
            <div [class]="'field field-' + (f.width || 'full')">
              @switch (f.type) {
                @case ('textarea') {
                  <mat-form-field appearance="outline">
                    <mat-label>{{ f.label }}</mat-label>
                    <textarea matInput rows="4" [formControlName]="f.name"></textarea>
                    @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
                  </mat-form-field>
                }
                @case ('number') {
                  <mat-form-field appearance="outline">
                    <mat-label>{{ f.label }}</mat-label>
                    <input matInput type="number" [formControlName]="f.name" />
                  </mat-form-field>
                }
                @case ('boolean') {
                  <mat-slide-toggle [formControlName]="f.name">{{ f.label }}</mat-slide-toggle>
                }
                @case ('select') {
                  <mat-form-field appearance="outline">
                    <mat-label>{{ f.label }}</mat-label>
                    <mat-select [formControlName]="f.name">
                      @for (o of f.options; track o) {
                        <mat-option [value]="o">{{ o }}</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                }
                @case ('json') {
                  <mat-form-field appearance="outline">
                    <mat-label>{{ f.label }}</mat-label>
                    <textarea matInput rows="6" [formControlName]="f.name" class="mono"></textarea>
                    @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
                    @if (form.get(f.name)?.errors?.['invalidJson']) {
                      <mat-error>Invalid JSON</mat-error>
                    }
                  </mat-form-field>
                }
                @default {
                  <mat-form-field appearance="outline">
                    <mat-label>{{ f.label }}</mat-label>
                    <input matInput [formControlName]="f.name" />
                    @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
                  </mat-form-field>
                }
              }
            </div>
          }
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button type="button" mat-button (click)="cancel()">Cancel</button>
        <button type="submit" mat-flat-button color="primary" [disabled]="form.invalid">
          {{ data.item ? 'Save changes' : 'Create' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    :host { display: block; }
    mat-dialog-content { min-width: 560px; max-width: 760px; max-height: 70vh; }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 20px;
      padding-top: 8px;
    }
    .field-full { grid-column: 1 / -1; }
    .field-half { grid-column: span 1; }
    @media (max-width: 700px) {
      mat-dialog-content { min-width: 0; }
      .grid { grid-template-columns: 1fr; }
      .field-half { grid-column: 1 / -1; }
    }
    .mono ::ng-deep textarea {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 13px;
    }
    mat-slide-toggle { display: block; padding: 8px 0; }
  `],
})
export class EntityDialogComponent {
  form;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: EntityDialogData,
    private dialogRef: MatDialogRef<EntityDialogComponent>,
    private fb: FormBuilder,
  ) {
    const group: Record<string, FormControl> = {};
    for (const f of data.config.fields) {
      const value = data.item?.[f.name];
      const initial = this.coerceInitial(f, value);
      const validators = f.required ? [Validators.required] : [];
      if (f.type === 'json') validators.push(this.jsonValidator);
      group[f.name] = this.fb.control(initial, validators);
    }
    this.form = this.fb.group(group);
  }

  private coerceInitial(f: FieldConfig, v: any): any {
    if (v === undefined || v === null) {
      if (f.type === 'boolean') return false;
      if (f.type === 'number') return 0;
      if (f.type === 'json') return '[]';
      return '';
    }
    if (f.type === 'json') {
      try {
        return typeof v === 'string' ? v : JSON.stringify(JSON.parse(JSON.stringify(v)), null, 2);
      } catch {
        return String(v);
      }
    }
    return v;
  }

  private jsonValidator(control: FormControl) {
    if (!control.value) return null;
    try { JSON.parse(control.value); return null; }
    catch { return { invalidJson: true }; }
  }

  save() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const out: Record<string, any> = {};
    for (const f of this.data.config.fields) {
      let v = raw[f.name];
      if (f.type === 'number') v = v === '' || v === null ? null : Number(v);
      // Stored as string in DB for plans.features etc — keep raw JSON string
      out[f.name] = v;
    }
    this.dialogRef.close(out);
  }

  cancel() { this.dialogRef.close(); }
}
