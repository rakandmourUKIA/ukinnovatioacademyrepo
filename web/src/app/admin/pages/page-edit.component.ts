import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { QuillModule } from 'ngx-quill';

import { AdminPagesService } from './admin-pages.service';
import { getPageDef, PageField } from './page-fields';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSection } from '../../shared/custom-sections.component';
import { AdminSaveErrorComponent, adminErrorMessage } from '../shared/admin-dialog-save';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { Subscription } from 'rxjs';

const PAGE_TO_PATH: Record<string, string> = {
  home: '/',
  about: '/about',
  contact: '/contact',
  certificates: '/certificates',
  services: '/services',
  sectors: '/sectors',
  partner: '/partner',
  presence: '/presence',
  consultancy: '/consultancy',
  faq: '/faq',
  'our-people': '/our-people',
  'visitor-map': '/visitor-map',
  footer: '/',
};

@Component({
  selector: 'app-page-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, MatProgressBarModule, MatSnackBarModule, MatTooltipModule, QuillModule, AdminSaveErrorComponent],
  template: `
    <a routerLink="/admin/pages" class="back">
      <mat-icon>arrow_back</mat-icon> All pages
    </a>

    <header class="page-head">
      <div>
        <h1>{{ def()?.label }}</h1>
        <p>{{ def()?.description }}</p>
      </div>
      <div class="head-actions">
        <button mat-stroked-button (click)="resetToDefaults()" [disabled]="loading() || saving() || loadError()">
          <mat-icon>undo</mat-icon> Reset to defaults
        </button>
        <button mat-stroked-button color="accent" (click)="preview()" [disabled]="loading() || saving() || loadError()">
          <mat-icon>visibility</mat-icon> Preview
        </button>
        <button mat-flat-button color="primary" (click)="save()" [disabled]="loading() || saving() || loadError()">
          <mat-icon>save</mat-icon> {{ saving() ? 'Saving…' : 'Save changes' }}
        </button>
      </div>
    </header>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <app-admin-save-error [message]="saveError()" />
    @if (loadError()) { <div role="alert">Page content could not be loaded. <button mat-button (click)="reload()">Retry</button></div> }

    @if (readyDefinition(); as d) {
      <div class="form">
        @for (section of sections(); track section) {
          <section class="sect">
            <h2>{{ section }}</h2>
            <div class="grid">
              @for (f of fieldsBySection()[section]; track f.key) {
                <label class="field" [class.full]="f.type === 'rich' || f.type === 'textarea'">
                  <span class="lbl">{{ f.label }}</span>
                  @if (f.type === 'rich') {
                    <quill-editor
                      class="quill"
                      [ngModel]="values[f.key]"
                      (ngModelChange)="values[f.key] = $event"
                      [styles]="{ 'min-height': (f.rows || 3) * 24 + 'px' }"
                    ></quill-editor>
                  } @else if (f.type === 'textarea') {
                    <textarea [(ngModel)]="values[f.key]" [rows]="f.rows || 4"></textarea>
                  } @else {
                    <input type="text" [(ngModel)]="values[f.key]" />
                  }
                  @if (f.hint) { <span class="hint">{{ f.hint }}</span> }
                </label>
              }
            </div>
          </section>
        }

        <section class="sect">
          <h2>Custom sections (appended to this page)</h2>
          <p class="sect-hint">
            Add extra sections to this page — each one renders at the bottom of the public page, after the standard content.
            Use the Preview button to see them before saving.
          </p>

          @for (s of customSections(); track s; let i = $index) {
            <div class="cs-row">
              <div class="cs-head">
                <span class="cs-no">Section {{ i + 1 }}</span>
                <span class="spacer"></span>
                <button mat-icon-button (click)="moveSection(i, -1)" [disabled]="i === 0" matTooltip="Move up">
                  <mat-icon>arrow_upward</mat-icon>
                </button>
                <button mat-icon-button (click)="moveSection(i, 1)" [disabled]="i === customSections().length - 1" matTooltip="Move down">
                  <mat-icon>arrow_downward</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="deleteSection(i)" matTooltip="Delete">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
              <div class="grid">
                <label class="field">
                  <span class="lbl">Eyebrow</span>
                  <input type="text" [ngModel]="s.eyebrow" (ngModelChange)="updateSection(i, 'eyebrow', $event)" />
                </label>
                <label class="field">
                  <span class="lbl">CTA label (optional)</span>
                  <input type="text" [ngModel]="s.ctaLabel" (ngModelChange)="updateSection(i, 'ctaLabel', $event)" />
                </label>
                <label class="field full">
                  <span class="lbl">Title — line 1</span>
                  <quill-editor class="quill" [ngModel]="s.titleLine1" (ngModelChange)="updateSection(i, 'titleLine1', $event)" [styles]="{ 'min-height': '60px' }"></quill-editor>
                </label>
                <label class="field full">
                  <span class="lbl">Title — line 2 (accent)</span>
                  <quill-editor class="quill" [ngModel]="s.titleLine2" (ngModelChange)="updateSection(i, 'titleLine2', $event)" [styles]="{ 'min-height': '60px' }"></quill-editor>
                </label>
                <label class="field full">
                  <span class="lbl">Body</span>
                  <quill-editor class="quill" [ngModel]="s.body" (ngModelChange)="updateSection(i, 'body', $event)" [styles]="{ 'min-height': '140px' }"></quill-editor>
                </label>
                <label class="field full">
                  <span class="lbl">CTA link (if CTA label set)</span>
                  <input type="text" [ngModel]="s.ctaHref" (ngModelChange)="updateSection(i, 'ctaHref', $event)" />
                </label>
              </div>
            </div>
          }

          <button mat-stroked-button color="primary" class="cs-add" (click)="addSection()">
            <mat-icon>add</mat-icon> Add section
          </button>
        </section>
      </div>
    }
  `,
  styles: [`
    .back { display: inline-flex; align-items: center; gap: 6px; color: var(--ink-3); font-size: 13px; margin-bottom: 16px; }
    .back mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .back:hover { color: var(--primary); }
    .page-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    .page-head h1 { font-family: var(--f-display); font-size: 32px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 6px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 14px; max-width: 60ch; }
    .head-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    button mat-icon { margin-right: 4px; font-size: 18px; }
    .form { display: grid; gap: 28px; margin-top: 16px; }
    .sect {
      background: white; border: 1px solid var(--line);
      border-radius: 14px; padding: 24px 26px;
    }
    .sect h2 {
      font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--gold-deep);
      margin: 0 0 18px;
    }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 22px; }
    @media (max-width: 700px) { .grid { grid-template-columns: 1fr; } }
    .field { display: grid; gap: 6px; }
    .field, .head-actions { min-width: 0; }
    .field input, .field textarea { min-width: 0; width: 100%; }
    .field.full { grid-column: 1 / -1; }
    .lbl { font-size: 13px; color: var(--ink-2); font-weight: 500; }
    .field input, .field textarea {
      background: var(--bg); border: 1px solid var(--line); border-radius: 9px;
      padding: 10px 12px; font: inherit; font-size: 14px; color: var(--ink);
      outline: none; transition: border-color 0.12s, box-shadow 0.12s;
    }
    .field textarea { resize: vertical; line-height: 1.5; font-family: var(--f-body); }
    .field input:focus, .field textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
    }
    .hint { font-size: 12px; color: var(--ink-3); }

    .quill { display: block; }
    :host ::ng-deep .ql-toolbar.ql-snow {
      border: 1px solid var(--line); border-radius: 9px 9px 0 0;
      background: var(--bg);
    }
    :host ::ng-deep .ql-container.ql-snow {
      border: 1px solid var(--line); border-top: 0;
      border-radius: 0 0 9px 9px; font: inherit; font-size: 14px;
      background: white; color: var(--ink);
    }
    :host ::ng-deep .ql-editor { min-height: 80px; line-height: 1.55; }
    :host ::ng-deep .ql-editor.ql-blank::before { color: var(--ink-3); font-style: normal; }

    .sect-hint { color: var(--ink-3); font-size: 13px; margin: -10px 0 18px; max-width: 70ch; line-height: 1.5; }
    .cs-row {
      background: var(--bg); border: 1px solid var(--line);
      border-radius: 12px; padding: 18px 20px; margin-bottom: 14px;
    }
    .cs-head { display: flex; align-items: center; gap: 6px; margin-bottom: 14px; }
    .cs-head .spacer { flex: 1; }
    .cs-no {
      font-family: var(--f-mono); font-size: 11px;
      letter-spacing: 0.12em; text-transform: uppercase;
      color: var(--gold-deep);
    }
    .cs-add { margin-top: 4px; }
    .cs-add mat-icon { margin-right: 4px; font-size: 18px; }
  `],
})
export class PageEditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(AdminPagesService);
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private savedSnapshot: string | null = null;
  private loadRequest?: Subscription;

  key = signal('');
  loading = signal(true);
  saving = signal(false);
  loadError = signal(false);
  saveError = signal<string | null>(null);
  def = computed(() => getPageDef(this.key()));
  readyDefinition = computed(() => !this.loading() && !this.loadError() ? this.def() : null);
  values: Record<string, string> = {};
  customSections = signal<CustomSection[]>([]);

  sections = computed(() => {
    const d = this.def();
    if (!d) return [];
    const seen = new Set<string>();
    const order: string[] = [];
    for (const f of d.fields) {
      const s = f.section || 'General';
      if (!seen.has(s)) { seen.add(s); order.push(s); }
    }
    return order;
  });

  fieldsBySection = computed(() => {
    const d = this.def();
    const out: Record<string, PageField[]> = {};
    if (!d) return out;
    for (const f of d.fields) {
      const s = f.section || 'General';
      (out[s] ||= []).push(f);
    }
    return out;
  });

  ngOnInit() {
    this.route.paramMap.subscribe((p) => {
      const k = p.get('key') || '';
      this.key.set(k);
      this.load();
    });
  }

  private load() {
    this.loadRequest?.unsubscribe();
    const d = this.def();
    if (!d) { this.loading.set(false); return; }
    this.loading.set(true);
    this.loadError.set(false);
    this.saveError.set(null);
    this.savedSnapshot = null;
    this.loadRequest = this.api.get(this.key()).subscribe({
      next: (saved) => {
        this.values = { ...d.defaults, ...saved };
        this.customSections.set(this.parseSections(this.values['_sections']));
        this.savedSnapshot = JSON.stringify(this.payload());
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(true);
        this.snack.open('Could not load the saved page. No changes have been applied.', 'Dismiss', { duration: 4000 });
      },
    });
  }

  private parseSections(raw: string | undefined): CustomSection[] {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }

  addSection() {
    this.customSections.update((s) => [...s, { eyebrow: '', titleLine1: '', titleLine2: '', body: '', ctaLabel: '', ctaHref: '' }]);
  }
  deleteSection(i: number) {
    this.customSections.update((s) => s.filter((_, idx) => idx !== i));
  }
  moveSection(i: number, delta: number) {
    this.customSections.update((arr) => {
      const j = i + delta;
      if (j < 0 || j >= arr.length) return arr;
      const next = [...arr];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }
  updateSection(i: number, key: keyof CustomSection, value: string) {
    this.customSections.update((arr) => arr.map((s, idx) => idx === i ? { ...s, [key]: value } : s));
  }

  save() {
    if (this.saving() || this.loading() || this.loadError() || this.savedSnapshot === null) return;
    this.saving.set(true);
    this.saveError.set(null);
    const payload = this.payload();
    this.api.save(this.key(), payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.savedSnapshot = JSON.stringify(payload);
        PageContentService.clearPreview(this.key());
        this.snack.open('Saved — refresh the public page to see changes.', 'Dismiss', { duration: 3000 });
      },
      error: (err) => { this.saving.set(false); this.saveError.set(adminErrorMessage(err)); },
    });
  }

  resetToDefaults() {
    const d = this.def();
    if (!d || this.loadError() || this.loading() || this.saving()) return;
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Reset this draft?', message: 'Replace the current draft with default content? The saved page will stay unchanged until you save.', confirmLabel: 'Reset draft' },
      width: '440px', maxWidth: '96vw',
    }).afterClosed().subscribe((yes) => {
      if (!yes) return;
      this.values = { ...d.defaults };
      this.customSections.set(this.parseSections(this.values['_sections']));
    });
  }

  reload() { this.load(); }
  ngOnDestroy() { this.loadRequest?.unsubscribe(); }
  isSaving() { return this.saving(); }
  private payload() { return { ...this.values, '_sections': JSON.stringify(this.customSections()) }; }
  hasUnsavedChanges() { return this.savedSnapshot !== null && JSON.stringify(this.payload()) !== this.savedSnapshot; }
  @HostListener('window:beforeunload', ['$event'])
  beforeUnload(event: BeforeUnloadEvent) {
    if (this.hasUnsavedChanges()) { event.preventDefault(); event.returnValue = ''; }
  }

  preview() {
    const key = this.key();
    const stashed = { ...this.values, '_sections': JSON.stringify(this.customSections()) };
    PageContentService.stashPreview(key, stashed);
    const path = PAGE_TO_PATH[key] ?? '/';
    const url = `${window.location.origin}${path}?preview=1`;
    window.open(url, '_blank', 'noopener');
    this.snack.open('Preview opened in a new tab — your edits are NOT saved yet.', 'Dismiss', { duration: 3500 });
  }
}
