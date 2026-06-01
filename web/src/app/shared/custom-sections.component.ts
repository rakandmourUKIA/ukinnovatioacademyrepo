import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SafeHtmlPipe } from './safe-html.pipe';

export interface CustomSection {
  id?: string;
  eyebrow?: string;
  titleLine1?: string;   // rich (Quill HTML)
  titleLine2?: string;   // rich
  body?: string;          // rich (Quill HTML — already includes <p>)
  ctaLabel?: string;
  ctaHref?: string;
}

/**
 * Renders an ordered list of admin-defined custom sections at the bottom
 * of any public page. Input is the raw JSON string stored under the
 * '_sections' key in PageContent.
 */
@Component({
  selector: 'app-custom-sections',
  standalone: true,
  imports: [CommonModule, RouterLink, SafeHtmlPipe],
  template: `
    @for (s of sections(); track s; let i = $index) {
      <section class="cs">
        <div class="wrap">
          @if (s.eyebrow) { <span class="eyebrow">{{ s.eyebrow }}</span> }
          @if (s.titleLine1 || s.titleLine2) {
            <h2>
              <span class="rich-inline" [innerHTML]="s.titleLine1 | safeHtml"></span>
              @if (s.titleLine2) {
                <span class="rich-inline" [innerHTML]="s.titleLine2 | safeHtml"></span>
              }
            </h2>
          }
          @if (s.body) {
            <div class="cs-body rich-block" [innerHTML]="s.body | safeHtml"></div>
          }
          @if (s.ctaLabel) {
            <a class="btn btn-primary btn-lg" [routerLink]="s.ctaHref || '/'">{{ s.ctaLabel }}</a>
          }
        </div>
      </section>
    }
  `,
  styles: [`
    .cs {
      padding: clamp(40px, 6vw, 88px) 0;
      border-top: 1px solid var(--line-2);
    }
    .cs h2 {
      font-family: var(--f-display);
      font-size: clamp(28px, 3.4vw, 44px);
      line-height: 1.08;
      letter-spacing: -0.025em;
      font-weight: 500;
      margin: 18px 0 18px;
      max-width: 22ch;
    }
    .cs-body {
      color: var(--ink-2);
      font-size: 16.5px;
      line-height: 1.6;
      margin: 0 0 14px;
      max-width: 70ch;
    }
    .cs-body p { margin: 0 0 14px; }
    .cs-body p:last-child { margin-bottom: 0; }
    .cs .btn { margin-top: 12px; }
  `],
})
export class CustomSectionsComponent {
  private raw = signal<string>('[]');
  @Input() set data(v: string | null | undefined) { this.raw.set(v ?? '[]'); }

  sections = computed<CustomSection[]>(() => {
    try {
      const parsed = JSON.parse(this.raw());
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  });
}
