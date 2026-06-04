import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FaqContent } from './block-types';

@Component({
  selector: 'app-faq-block',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="fb">
      <div class="wrap">
        @if (data?.eyebrow || data?.title) {
          <header class="fb-head">
            @if (data?.eyebrow) { <span class="eyebrow">{{ data?.eyebrow }}</span> }
            @if (data?.title) { <h2>{{ data?.title }}</h2> }
          </header>
        }
        <div class="faq-list">
          @for (q of data?.items || []; track $index; let i = $index) {
            <details class="faq-item" [attr.open]="i === 0 ? '' : null">
              <summary class="faq-q">{{ q.question }}</summary>
              <div class="faq-a">{{ q.answer }}</div>
            </details>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .fb { padding: clamp(40px, 6vw, 88px) 0; }
    .fb-head { margin-bottom: clamp(28px, 4vw, 48px); max-width: 60ch; }
    .fb-head h2 {
      font-family: var(--f-display); font-size: clamp(28px, 3.4vw, 44px);
      font-weight: 500; letter-spacing: -0.025em; margin: 14px 0 0;
    }
  `],
})
export class FaqBlockComponent {
  @Input() data?: FaqContent;
}
