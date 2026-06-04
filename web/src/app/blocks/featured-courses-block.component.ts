import { Component, Input, OnChanges, OnInit, SimpleChanges, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService, CourseCard } from '../core/services/catalog.service';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { FeaturedCoursesContent } from './block-types';

/**
 * Live featured-courses grid. Pulls courses from CatalogService, optionally
 * filters to featured-only, and slices to the configured limit. Renders the
 * same card design as the home page.
 */
@Component({
  selector: 'app-featured-courses-block',
  standalone: true,
  imports: [CommonModule, RouterLink, SafeHtmlPipe],
  template: `
    <section class="fcb">
      <div class="wrap">
        <div class="fcb-head">
          <div>
            @if (data?.eyebrow) { <span class="eyebrow">{{ data?.eyebrow }}</span> }
            <h2>
              <span class="rich-inline" [innerHTML]="data?.titleLine1 | safeHtml"></span>
              @if (data?.titleLine2) {
                <span class="rich-inline fcb-accent" [innerHTML]="data?.titleLine2 | safeHtml"></span>
              }
            </h2>
          </div>
          @if (data?.subhead) {
            <p class="fcb-sub">{{ data?.subhead }}</p>
          }
        </div>

        @if (loading()) {
          <p class="muted">Loading courses…</p>
        } @else if (visible().length === 0) {
          <p class="muted">No courses to show yet.</p>
        } @else {
          <div class="courses" data-style="classic">
            @for (course of visible(); track course.id) {
              <a class="card" data-style="classic" [routerLink]="['/courses', course.slug]">
                <div class="thumb" [class.thumb-photo]="course.imageUrl">
                  @if (course.imageUrl) {
                    <img class="thumb-img" [src]="course.imageUrl" [alt]="course.title" />
                    <span class="thumb-shade"></span>
                    <span class="tag" *ngIf="course.tag">{{ course.tag }}</span>
                  } @else {
                    <div class="thumb-fill" [attr.data-tone]="course.tone">
                      <div class="glyph">{{ course.glyph }}</div>
                      <span class="tag" *ngIf="course.tag">{{ course.tag }}</span>
                    </div>
                  }
                </div>
                <div class="body">
                  <div class="meta-row"><span class="pill">{{ course.category }}</span></div>
                  <h3>{{ course.title }}</h3>
                  <p>{{ course.cardText }}</p>
                  <div class="footer">
                    <span class="price">{{ course.priceLabel }}</span>
                    <span class="duration">{{ course.durationLabel }}</span>
                  </div>
                </div>
              </a>
            }
          </div>
        }

        @if (data?.viewAllLabel) {
          <div class="fcb-cta">
            <a class="btn btn-ghost btn-lg" [routerLink]="data?.viewAllHref || '/courses'">{{ data?.viewAllLabel }}</a>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .fcb { padding: clamp(40px, 6vw, 88px) 0; }
    .fcb-head {
      display: grid; grid-template-columns: 1.2fr 0.8fr;
      gap: clamp(32px, 5vw, 80px);
      align-items: end;
      margin-bottom: 56px;
    }
    @media (max-width: 800px) { .fcb-head { grid-template-columns: 1fr; } }
    .fcb-head h2 {
      font-family: var(--f-display);
      font-size: clamp(34px, 4.4vw, 56px);
      line-height: 1.02;
      font-weight: 400; letter-spacing: -0.03em;
      max-width: 16ch;
      margin: 14px 0 0;
    }
    .fcb-accent { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .fcb-sub { color: var(--ink-2); max-width: 40ch; margin: 0; font-size: 16px; }
    .fcb-cta { margin-top: 40px; display: flex; justify-content: center; }
    .muted { color: var(--ink-3); }
  `],
})
export class FeaturedCoursesBlockComponent implements OnInit, OnChanges {
  @Input() data?: FeaturedCoursesContent;

  private catalog = inject(CatalogService);
  private all = signal<CourseCard[]>([]);
  loading = signal(true);

  visible = computed<CourseCard[]>(() => {
    const list = this.all();
    const cfg = this.data;
    const featured = (cfg?.featuredOnly !== false) ? list.filter((c) => c.isFeatured) : list;
    const pick = featured.length ? featured : list;
    const limit = cfg?.limit && cfg.limit > 0 ? cfg.limit : 6;
    return pick.slice(0, limit);
  });

  ngOnInit() { this.load(); }
  ngOnChanges(_c: SimpleChanges) { /* visible() recomputes via signal */ }

  private load() {
    this.catalog.courses().subscribe({
      next: (list) => { this.all.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
