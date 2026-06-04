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
        <div class="pb-grid">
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
    .pb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 800px) { .pb-grid { grid-template-columns: 1fr; } }
    .pb-item { background: var(--bg); border: 1px solid var(--line); border-radius: 16px; padding: 32px 30px; }
    .pb-no { font-family: var(--f-display); font-size: 30px; font-weight: 600; color: var(--gold-deep); letter-spacing: -0.03em; line-height: 1; }
    .pb-item h3 { font-family: var(--f-display); font-size: 21px; font-weight: 500; letter-spacing: -0.015em; margin: 14px 0 16px; }
    .pb-item ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 9px; }
    .pb-item li { color: var(--ink-3); font-size: 14px; line-height: 1.5; padding-left: 18px; position: relative; }
    .pb-item li::before { content: "—"; position: absolute; left: 0; color: var(--gold-deep); }
  `],
})
export class PillarsBlockComponent {
  @Input() data?: PillarsContent;
  pad(n: number): string { return String(n).padStart(2, '0'); }
  splitLines(s?: string): string[] { return (s ?? '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean); }
}
