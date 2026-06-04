import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { PillarsContent } from './block-types';

@Component({
  selector: 'app-pillars-block',
  standalone: true,
  imports: [CommonModule, SafeHtmlPipe],
  template: `
    <section class="pb">
      <div class="wrap">
        @if (data?.eyebrow || data?.titleLine1) {
          <header class="pb-head">
            @if (data?.eyebrow) { <span class="eyebrow">{{ data?.eyebrow }}</span> }
            <h2>
              <span class="rich-inline" [innerHTML]="data?.titleLine1 | safeHtml"></span>
              @if (data?.titleLine2) {
                <span class="rich-inline pb-accent" [innerHTML]="data?.titleLine2 | safeHtml"></span>
              }
            </h2>
          </header>
        }
        <div class="pb-grid" [attr.data-count]="(data?.items || []).length">
          @for (p of data?.items || []; track $index) {
            <div class="pb-item">
              <span class="pb-no">{{ pad($index + 1) }}</span>
              <h3>{{ p.title }}</h3>
              <ul>
                @for (line of splitLines(p.bullets); track $index) {
                  <li>{{ line }}</li>
                }
              </ul>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .pb { padding: clamp(40px, 6vw, 88px) 0; }
    .pb-head { margin-bottom: clamp(28px, 4vw, 48px); }
    .pb-head h2 {
      font-family: var(--f-display); font-size: clamp(32px, 4vw, 56px);
      font-weight: 400; letter-spacing: -0.03em; margin: 14px 0 0;
      line-height: 1.05; max-width: 16ch;
    }
    .pb-accent { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    /* Pick the column count from the data attribute on the grid — looks clean
       across 2, 3, 4 and 6 item layouts without ever orphaning a single card. */
    .pb-grid {
      display: grid;
      gap: clamp(32px, 4vw, 64px);
      grid-template-columns: repeat(3, 1fr);  /* sensible default */
    }
    .pb-grid[data-count="1"] { grid-template-columns: 1fr; }
    .pb-grid[data-count="2"] { grid-template-columns: repeat(2, 1fr); }
    .pb-grid[data-count="4"] { grid-template-columns: repeat(2, 1fr); }
    .pb-grid[data-count="5"], .pb-grid[data-count="6"] { grid-template-columns: repeat(3, 1fr); }
    @media (max-width: 900px) {
      .pb-grid, .pb-grid[data-count] { grid-template-columns: repeat(2, 1fr); gap: 32px; }
    }
    @media (max-width: 600px) {
      .pb-grid, .pb-grid[data-count] { grid-template-columns: 1fr; gap: 28px; }
    }

    /* Flat, editorial styling — no card chrome. A hairline rule on top
       separates each pillar; the big gold numeral anchors it. */
    .pb-item {
      padding: 24px 0 0;
      border-top: 1px solid var(--line);
    }
    .pb-no {
      display: block;
      font-family: var(--f-display);
      font-size: 38px;
      font-weight: 500;
      color: var(--gold-deep);
      letter-spacing: -0.03em;
      line-height: 1;
    }
    .pb-item h3 {
      font-family: var(--f-display);
      font-size: 22px;
      font-weight: 500;
      letter-spacing: -0.015em;
      margin: 18px 0 18px;
      color: var(--ink);
    }
    .pb-item ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
    .pb-item li {
      color: var(--ink-2);
      font-size: 14.5px;
      line-height: 1.55;
      padding-left: 20px;
      position: relative;
    }
    .pb-item li::before {
      content: "—";
      position: absolute;
      left: 0;
      color: var(--gold-deep);
    }
  `],
})
export class PillarsBlockComponent {
  @Input() data?: PillarsContent;
  pad(n: number): string { return String(n).padStart(2, '0'); }
  splitLines(s?: string): string[] { return (s ?? '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean); }
}
