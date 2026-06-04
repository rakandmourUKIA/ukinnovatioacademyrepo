import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { AnyBlock } from '../../blocks/block-types';
import { BlockRendererComponent } from '../../blocks/block-renderer.component';

type Viewport = 'desktop' | 'tablet' | 'mobile';

/**
 * Live, in-place preview pane for the page editor.
 *
 * Renders the same block components as the public /p/:slug route, but inside
 * a constrained "stage" so the admin can flick between desktop / tablet /
 * mobile widths without leaving the editor. Updates instantly whenever the
 * parent's blocks input changes.
 */
@Component({
  selector: 'app-live-preview',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTooltipModule, BlockRendererComponent],
  template: `
    <div class="lp">
      <header class="lp-head">
        <span class="lp-label">
          <mat-icon class="lp-label-icon">visibility</mat-icon>
          Live preview
        </span>
        <div class="lp-viewport-toggle">
          <button type="button" [class.active]="width() === 'desktop'" (click)="width.set('desktop')" matTooltip="Desktop">
            <mat-icon>desktop_windows</mat-icon>
          </button>
          <button type="button" [class.active]="width() === 'tablet'" (click)="width.set('tablet')" matTooltip="Tablet">
            <mat-icon>tablet_mac</mat-icon>
          </button>
          <button type="button" [class.active]="width() === 'mobile'" (click)="width.set('mobile')" matTooltip="Mobile">
            <mat-icon>smartphone</mat-icon>
          </button>
        </div>
      </header>

      <div class="lp-scroll">
        @if (!blocks || blocks.length === 0) {
          <div class="lp-empty">
            <mat-icon>preview</mat-icon>
            <p>No blocks yet — add a block on the left and it will appear here.</p>
          </div>
        } @else {
          <div class="lp-stage" [class.lp-stage-tablet]="width() === 'tablet'" [class.lp-stage-mobile]="width() === 'mobile'">
            <div class="lp-canvas">
              @for (b of blocks; track b.id) {
                <app-block-renderer [block]="b" />
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }

    .lp {
      display: flex; flex-direction: column;
      height: 100%;
      background: white;
      border: 1px solid var(--line);
      border-radius: 14px;
      overflow: hidden;
    }
    .lp-head {
      display: flex; align-items: center; justify-content: space-between;
      gap: 12px; padding: 10px 14px;
      background: var(--bg-2);
      border-bottom: 1px solid var(--line);
      flex-shrink: 0;
    }
    .lp-label {
      display: inline-flex; align-items: center; gap: 8px;
      font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--ink-3);
    }
    .lp-label-icon { font-size: 14px; width: 14px; height: 14px; color: var(--primary); }
    .lp-viewport-toggle {
      display: inline-flex; gap: 2px;
      background: white; border: 1px solid var(--line);
      border-radius: 999px; padding: 2px;
    }
    .lp-viewport-toggle button {
      display: inline-flex; align-items: center; justify-content: center;
      width: 32px; height: 28px;
      background: transparent; border: 0; border-radius: 999px;
      cursor: pointer; color: var(--ink-3);
      transition: background 0.12s, color 0.12s;
    }
    .lp-viewport-toggle button:hover { color: var(--ink); }
    .lp-viewport-toggle button.active { background: var(--ink); color: var(--gold); }
    .lp-viewport-toggle mat-icon { font-size: 16px; width: 16px; height: 16px; }

    .lp-scroll {
      flex: 1; overflow-y: auto; background: var(--bg);
      /* a faint vignette so the preview feels separated from real content */
      box-shadow: inset 0 6px 12px -10px rgba(15, 25, 60, 0.08);
    }
    .lp-empty {
      padding: 80px 32px;
      text-align: center; color: var(--ink-3);
    }
    .lp-empty mat-icon { font-size: 40px; width: 40px; height: 40px; color: var(--ink-4); margin-bottom: 8px; }
    .lp-empty p { font-size: 14px; margin: 0; max-width: 36ch; margin: 0 auto; line-height: 1.5; }

    /* The canvas is where block components actually render. We shrink it for
       tablet / mobile widths so the admin can sanity-check responsive layouts. */
    .lp-stage { transition: padding 0.18s ease; }
    .lp-canvas { background: var(--bg); }
    .lp-stage-tablet  .lp-canvas { max-width: 820px; margin: 0 auto; border-left: 1px solid var(--line-2); border-right: 1px solid var(--line-2); }
    .lp-stage-mobile  .lp-canvas { max-width: 420px; margin: 0 auto; border-left: 1px solid var(--line-2); border-right: 1px solid var(--line-2); }
  `],
})
export class LivePreviewComponent {
  @Input({ required: true }) blocks: AnyBlock[] = [];
  width = signal<Viewport>('desktop');
}
