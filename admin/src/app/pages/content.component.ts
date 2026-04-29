import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ApiService } from '../core/api.service';
import { CONTENT_KEYS } from '../core/entity-configs';

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
  ],
  template: `
    <header class="page-head">
      <a routerLink="/content" class="back">
        <span class="material-symbols-outlined">arrow_back</span>
        All site content
      </a>
      <h1>{{ label() || key() }}</h1>
      <p>
        Edit the JSON structure for this section. Stored under the key
        <code>{{ key() }}</code> and rendered live on the public site.
      </p>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-form-field appearance="outline">
        <mat-label>JSON content</mat-label>
        <textarea matInput rows="22" [formControl]="json" class="mono" spellcheck="false"></textarea>
        @if (json.errors?.['invalidJson']) {
          <mat-error>Invalid JSON. Fix syntax before saving.</mat-error>
        }
      </mat-form-field>

      <div class="actions">
        <button mat-stroked-button type="button" (click)="reset()" [disabled]="loading()">
          <span class="material-symbols-outlined">undo</span>
          Discard changes
        </button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || loading()">
          <span class="material-symbols-outlined">save</span>
          Save
        </button>
      </div>
    </form>
  `,
  styles: [`
    .page-head { margin-bottom: 24px; }
    .page-head h1 { font-size: 26px; margin-bottom: 6px; }
    .page-head p { color: var(--ink-3); margin: 0; }
    code {
      background: var(--bg);
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 12px;
    }
    .back {
      display: inline-flex; align-items: center; gap: 6px;
      color: var(--ink-3);
      font-size: 13px;
      margin-bottom: 16px;
    }
    .back .material-symbols-outlined { font-size: 18px; }
    .back:hover { color: var(--primary); }
    .actions {
      display: flex; gap: 10px; justify-content: flex-end;
      margin-top: 8px;
    }
    button .material-symbols-outlined { font-size: 18px; margin-right: 4px; }
    .mono ::ng-deep textarea {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 13px;
      line-height: 1.55;
    }
  `],
})
export class ContentComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private snack = inject(MatSnackBar);

  key = signal<string>('');
  label = signal<string | null>(null);
  loading = signal(false);
  initialJson = signal<string>('');

  json = new FormControl('', { nonNullable: true, validators: [Validators.required, this.jsonValidator] });
  form = this.fb.group({ json: this.json });

  ngOnInit() {
    this.route.paramMap.subscribe((p) => {
      const k = p.get('key') || '';
      this.key.set(k);
      const found = CONTENT_KEYS.find((c) => c.key === k);
      this.label.set(found ? found.label : null);
      this.load();
    });
  }

  jsonValidator(c: FormControl) {
    if (!c.value) return null;
    try { JSON.parse(c.value); return null; }
    catch { return { invalidJson: true }; }
  }

  async load() {
    this.loading.set(true);
    try {
      const data = await this.api.toPromise(this.api.contentGet(this.key()));
      const text = JSON.stringify(data, null, 2);
      this.json.setValue(text);
      this.initialJson.set(text);
    } catch (e: any) {
      if (e?.status === 404) {
        const empty = '{}';
        this.json.setValue(empty);
        this.initialJson.set(empty);
      } else {
        this.snack.open('Load failed: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
      }
    } finally {
      this.loading.set(false);
    }
  }

  reset() {
    this.json.setValue(this.initialJson());
  }

  async save() {
    if (this.form.invalid) return;
    let parsed: any;
    try { parsed = JSON.parse(this.json.value); }
    catch { return; }
    this.loading.set(true);
    try {
      await this.api.toPromise(this.api.contentSet(this.key(), parsed));
      this.initialJson.set(this.json.value);
      this.snack.open('Saved', 'Dismiss', { duration: 2500 });
    } catch (e: any) {
      this.snack.open('Save failed: ' + (e?.error?.error || e.message), 'Dismiss', { duration: 4000 });
    } finally {
      this.loading.set(false);
    }
  }
}
