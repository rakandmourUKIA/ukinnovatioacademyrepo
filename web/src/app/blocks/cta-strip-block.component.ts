import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { CtaStripContent } from './block-types';

@Component({
  selector: 'app-cta-strip-block',
  standalone: true,
  imports: [CommonModule, RouterLink, SafeHtmlPipe],
  template: `
    <section class="csb">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            @if (data?.eyebrow) { <span class="eyebrow" style="color:var(--gold)">{{ data?.eyebrow }}</span> }
            <h2 style="margin-top:18px">
              <span class="rich-inline" [innerHTML]="data?.titleLine1 | safeHtml"></span>
              @if (data?.titleLine2) {
                <span class="rich-inline" [innerHTML]="data?.titleLine2 | safeHtml"></span>
              }
            </h2>
            @if (data?.body) {
              <div class="rich-block" [innerHTML]="data?.body | safeHtml"></div>
            }
          </div>
          <div class="cta-form">
            @if (data?.primaryCtaLabel) {
              <a class="btn btn-gold btn-lg" [routerLink]="data?.primaryCtaHref || '/'">{{ data?.primaryCtaLabel }}</a>
            }
            @if (data?.secondaryCtaLabel) {
              <a class="btn btn-ghost btn-lg" [routerLink]="data?.secondaryCtaHref || '/'" style="border-color:rgba(255,255,255,0.25);color:#fff">{{ data?.secondaryCtaLabel }}</a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .csb { padding: clamp(40px, 6vw, 88px) 0; }
    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class CtaStripBlockComponent {
  @Input() data?: CtaStripContent;
}
