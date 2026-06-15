import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { HeroContent } from './block-types';

@Component({
  selector: 'app-hero-block',
  standalone: true,
  imports: [CommonModule, RouterLink, SafeHtmlPipe],
  template: `
    <section class="hb">
      <div class="wrap hb-grid" [class.hb-grid-single]="!data?.imageUrl">
        <div class="hb-copy">
          @if (data?.eyebrow) { <span class="eyebrow">{{ data?.eyebrow }}</span> }
          <h1>
            <span class="rich-inline" [innerHTML]="data?.titleLine1 | safeHtml"></span>
            @if (data?.titleLine2) {
              <span class="rich-inline hb-accent" [innerHTML]="data?.titleLine2 | safeHtml"></span>
            }
          </h1>
          @if (data?.lead) {
            <div class="hb-lead rich-block" [innerHTML]="data?.lead | safeHtml"></div>
          }
          @if (data?.primaryCtaLabel || data?.secondaryCtaLabel) {
            <div class="hb-actions">
              @if (data?.primaryCtaLabel) {
                <a class="btn btn-primary btn-lg" [routerLink]="data?.primaryCtaHref || '/'">{{ data?.primaryCtaLabel }}</a>
              }
              @if (data?.secondaryCtaLabel) {
                <a class="btn btn-ghost btn-lg" [routerLink]="data?.secondaryCtaHref || '/'">{{ data?.secondaryCtaLabel }}</a>
              }
            </div>
          }
        </div>
        @if (data?.imageUrl) {
          <div class="hb-image">
            <img [src]="data?.imageUrl" [alt]="data?.titleLine1 || ''" />
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .hb { padding: clamp(36px, 5vw, 72px) 0 clamp(20px, 3vw, 40px); }
    .hb-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: clamp(32px, 4vw, 64px); align-items: center; }
    .hb-grid-single { grid-template-columns: 1fr; }
    @media (max-width: 900px) { .hb-grid { grid-template-columns: 1fr; } }
    .hb-copy h1 {
      font-family: var(--f-display);
      font-size: clamp(28px, 3.5vw, 40px);
      line-height: 1.15; letter-spacing: -0.02em; font-weight: 700;
      margin: 14px 0 18px; max-width: 26ch; color: var(--ink);
    }
    .hb-accent { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .hb-lead { color: var(--ink-2); font-size: clamp(13px, 1.05vw, 15px); line-height: 1.55; max-width: 56ch; margin-bottom: 24px; }
    .hb-actions { display: flex; flex-wrap: wrap; gap: 12px; }
    .hb-image {
      aspect-ratio: 16 / 9;
      border-radius: 18px; overflow: hidden;
      background: linear-gradient(160deg, oklch(0.24 0.07 260), oklch(0.14 0.04 260));
    }
    .hb-image img { width: 100%; height: 100%; object-fit: contain; display: block; }

    /* When the hero has no image, fill the empty right column with the lead +
       actions — heading sits left, supporting copy sits right, side by side.
       Keeps the page visually balanced instead of leaving half the width blank. */
    @media (min-width: 900px) {
      .hb-grid-single .hb-copy {
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        column-gap: clamp(40px, 5vw, 80px);
        row-gap: 12px;
        align-items: center;
      }
      .hb-grid-single .hb-copy .eyebrow { grid-column: 1; grid-row: 1; align-self: end; }
      .hb-grid-single .hb-copy h1 { grid-column: 1; grid-row: 2; max-width: 16ch; margin: 0; }
      .hb-grid-single .hb-copy .hb-lead {
        grid-column: 2; grid-row: 1 / 3;
        align-self: center;
        max-width: 56ch;
        margin: 0;
        font-size: clamp(13px, 1.05vw, 15px);
      }
      .hb-grid-single .hb-copy .hb-actions { grid-column: 1 / -1; grid-row: 3; margin-top: 14px; }
    }
  `],
})
export class HeroBlockComponent {
  @Input() data?: HeroContent;
}
