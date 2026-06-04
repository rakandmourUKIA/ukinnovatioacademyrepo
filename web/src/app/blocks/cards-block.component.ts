import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardsContent } from './block-types';

@Component({
  selector: 'app-cards-block',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="cb">
      <div class="wrap">
        @if (data?.eyebrow || data?.title) {
          <header class="cb-head">
            @if (data?.eyebrow) { <span class="eyebrow">{{ data?.eyebrow }}</span> }
            @if (data?.title) { <h2>{{ data?.title }}</h2> }
            @if (data?.subhead) { <p>{{ data?.subhead }}</p> }
          </header>
        }
        <div class="cb-grid">
          @for (c of data?.items || []; track $index) {
            <article class="cb-card">
              <div class="cb-thumb">
                @if (c.imageUrl) {
                  <img [src]="c.imageUrl" [alt]="c.title || ''" />
                } @else {
                  <div class="cb-thumb-fallback">{{ c.title?.charAt(0) || '·' }}</div>
                }
              </div>
              <div class="cb-body">
                @if (c.title) { <h3>{{ c.title }}</h3> }
                @if (c.body) { <p>{{ c.body }}</p> }
                @if (c.ctaLabel) {
                  <a class="cb-cta" [routerLink]="c.ctaHref || '/'">{{ c.ctaLabel }} →</a>
                }
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .cb { padding: clamp(40px, 6vw, 88px) 0; }
    .cb-head { margin-bottom: clamp(28px, 4vw, 48px); max-width: 60ch; }
    .cb-head h2 {
      font-family: var(--f-display); font-size: clamp(28px, 3.4vw, 44px);
      font-weight: 500; letter-spacing: -0.025em; margin: 14px 0 12px;
    }
    .cb-head p { color: var(--ink-2); font-size: 16px; margin: 0; line-height: 1.55; }
    .cb-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    @media (max-width: 980px) { .cb-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px) { .cb-grid { grid-template-columns: 1fr; } }
    .cb-card {
      background: var(--bg); border: 1px solid var(--line);
      border-radius: 16px; overflow: hidden;
      display: flex; flex-direction: column;
      transition: transform 0.22s, border-color 0.22s, box-shadow 0.22s;
    }
    .cb-card:hover { transform: translateY(-3px); border-color: var(--gold); box-shadow: 0 28px 56px -32px rgba(20,30,80,0.22); }
    .cb-thumb { aspect-ratio: 4 / 3; background: linear-gradient(160deg, oklch(0.24 0.07 260), oklch(0.14 0.04 260)); position: relative; }
    .cb-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .cb-thumb-fallback {
      position: absolute; inset: 0; display: grid; place-items: center;
      font-family: var(--f-display); font-size: 64px; font-weight: 500;
      color: var(--gold); opacity: 0.7;
    }
    .cb-body { padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 8px; }
    .cb-body h3 { font-family: var(--f-display); font-size: 19px; font-weight: 500; letter-spacing: -0.015em; margin: 0; }
    .cb-body p { color: var(--ink-2); font-size: 14.5px; line-height: 1.55; margin: 0; }
    .cb-cta { color: var(--primary); font-weight: 500; font-size: 13.5px; margin-top: auto; padding-top: 8px; }
  `],
})
export class CardsBlockComponent {
  @Input() data?: CardsContent;
}
