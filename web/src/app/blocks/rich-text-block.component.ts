import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { RichTextContent } from './block-types';

@Component({
  selector: 'app-rich-text-block',
  standalone: true,
  imports: [CommonModule, SafeHtmlPipe],
  template: `
    <section class="rt">
      <div class="wrap">
        <div class="rt-body rich-block" [class.rt-narrow]="data?.maxWidth === 'narrow'" [class.rt-wide]="data?.maxWidth === 'wide'" [innerHTML]="data?.html | safeHtml"></div>
      </div>
    </section>
  `,
  styles: [`
    .rt { padding: clamp(36px, 5vw, 72px) 0; }
    .rt-body { color: var(--ink-2); font-size: 16.5px; line-height: 1.7; }
    .rt-body p { margin: 0 0 16px; }
    .rt-body h2, .rt-body h3 { color: var(--ink); font-family: var(--f-display); font-weight: 500; margin: 24px 0 10px; line-height: 1.2; }
    .rt-body h2 { font-size: 28px; letter-spacing: -0.02em; }
    .rt-body h3 { font-size: 20px; letter-spacing: -0.015em; }
    .rt-body ul, .rt-body ol { padding-left: 1.4em; margin: 0 0 16px; }
    .rt-body li { margin: 0 0 6px; }
    .rt-body a { color: var(--primary); text-decoration: underline; }
    .rt-narrow { max-width: 60ch; }
    .rt-wide { max-width: 100%; }
  `],
})
export class RichTextBlockComponent {
  @Input() data?: RichTextContent;
}
