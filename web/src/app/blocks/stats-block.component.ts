import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatsContent } from './block-types';

@Component({
  selector: 'app-stats-block',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="sb">
      <div class="wrap">
        <div class="sb-grid" [attr.data-count]="data?.items?.length || 0">
          @for (s of data?.items || []; track $index) {
            <div class="sb-item">
              <div class="sb-num">{{ s.num }}</div>
              <div class="sb-lbl">{{ s.label }}</div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .sb { padding: clamp(28px, 4vw, 56px) 0; }
    .sb-grid {
      display: grid; grid-template-columns: repeat(4, 1fr);
      border-top: 1px solid var(--line); padding-top: 28px;
    }
    .sb-grid[data-count="3"] { grid-template-columns: repeat(3, 1fr); }
    .sb-grid[data-count="2"] { grid-template-columns: repeat(2, 1fr); }
    .sb-grid[data-count="1"] { grid-template-columns: 1fr; }
    @media (max-width: 720px) { .sb-grid { grid-template-columns: repeat(2, 1fr); gap: 24px 0; } }
    .sb-item { padding: 0 28px; border-right: 1px solid var(--line-2); }
    .sb-item:first-child { padding-left: 0; }
    .sb-item:last-child { border-right: 0; padding-right: 0; }
    .sb-num {
      font-family: var(--f-display);
      font-size: clamp(32px, 4vw, 48px);
      font-weight: 500; letter-spacing: -0.035em; line-height: 1;
      color: var(--ink);
    }
    .sb-lbl { font-size: 12.5px; color: var(--ink-3); margin-top: 10px; }
  `],
})
export class StatsBlockComponent {
  @Input() data?: StatsContent;
}
