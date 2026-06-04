import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { TwoColumnContent } from './block-types';

@Component({
  selector: 'app-two-column-block',
  standalone: true,
  imports: [CommonModule, SafeHtmlPipe],
  template: `
    <section class="tc">
      <div class="wrap tc-grid">
        <div class="rich-block tc-col" [innerHTML]="data?.leftHtml | safeHtml"></div>
        <div class="rich-block tc-col" [innerHTML]="data?.rightHtml | safeHtml"></div>
      </div>
    </section>
  `,
  styles: [`
    .tc { padding: clamp(36px, 5vw, 72px) 0; }
    .tc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(28px, 4vw, 64px); align-items: start; }
    @media (max-width: 800px) { .tc-grid { grid-template-columns: 1fr; } }
    .tc-col { color: var(--ink-2); font-size: 16px; line-height: 1.65; }
    .tc-col p { margin: 0 0 14px; }
    .tc-col h2, .tc-col h3 { color: var(--ink); font-family: var(--f-display); font-weight: 500; margin: 18px 0 8px; }
    .tc-col h2 { font-size: 24px; letter-spacing: -0.02em; }
    .tc-col h3 { font-size: 18px; letter-spacing: -0.015em; }
    .tc-col ul, .tc-col ol { padding-left: 1.4em; margin: 0 0 14px; }
    .tc-col li { margin: 0 0 6px; }
    .tc-col a { color: var(--primary); text-decoration: underline; }
  `],
})
export class TwoColumnBlockComponent {
  @Input() data?: TwoColumnContent;
}
