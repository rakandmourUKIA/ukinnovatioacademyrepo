import { Component, DestroyRef, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { CatalogService, CourseCard, ApiCategory } from '../../core/services/catalog.service';
import { CourseSort, catalogueCategories, filterCatalogue, isPubliclyPriced } from './catalogue.helpers';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule],
  template: `
    <section class="catalogue-header">
      <div class="wrap">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a routerLink="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Courses</span>
        </nav>
        <div class="catalogue-heading">
          <div>
            <h1>Course catalogue</h1>
            <p>Accredited programmes across <em>every discipline</em>.</p>
          </div>
          <div class="course-search" role="search">
            <mat-icon aria-hidden="true">search</mat-icon>
            <input type="search" aria-label="Search courses" placeholder="Search courses" autocomplete="off"
              [ngModel]="query()" (ngModelChange)="query.set($event)" />
            @if (query()) {
              <button type="button" class="icon-button" aria-label="Clear search" title="Clear search" (click)="query.set('')"><mat-icon aria-hidden="true">close</mat-icon></button>
            }
          </div>
        </div>
      </div>
    </section>

    <section class="catalogue-section">
      <div class="wrap catalogue">
        <aside class="filters" [class.is-open]="filtersOpen()" aria-label="Course filters">
          <button type="button" class="mobile-filter-toggle" [attr.aria-expanded]="filtersOpen()" aria-controls="course-filters" (click)="filtersOpen.set(!filtersOpen())">
            <mat-icon aria-hidden="true">tune</mat-icon><span>Filters{{ selectedCategories().length ? ' (' + selectedCategories().length + ')' : '' }}</span>
            <mat-icon class="expand-icon" aria-hidden="true">{{ filtersOpen() ? 'expand_less' : 'expand_more' }}</mat-icon>
          </button>
          <div class="filters-body" id="course-filters">
            <div class="filter-block">
              <div class="filter-head">
                <h2>Categories</h2>
                @if (selectedCategories().length) { <button type="button" class="clear" (click)="clearCategories()">Clear</button> }
              </div>
              @for (cat of categories(); track cat.name) {
                <label class="check">
                  <input type="checkbox" [checked]="selectedCategories().includes(cat.name)" (change)="toggleCategory(cat.name)" />
                  <span>{{ cat.name }}</span><span class="count">{{ cat.count }}</span>
                </label>
              }
              @if (!loading() && !loadError() && !categories().length) { <p class="muted">No categories available.</p> }
            </div>

            @if (hasPublicPrices()) {
              <div class="filter-block">
                <div class="filter-head"><h2 id="price-label">Max price</h2><span class="price-val">{{ maxPrice() | currency:'GBP':'symbol':'1.0-0' }}</span></div>
                <input type="range" aria-labelledby="price-label" min="0" [max]="priceMaximum()" step="50"
                  [ngModel]="maxPrice()" (ngModelChange)="maxPrice.set($event)" class="range" />
                <div class="range-labels"><span>{{ 0 | currency:'GBP':'symbol':'1.0-0' }}</span><span>{{ priceMaximum() | currency:'GBP':'symbol':'1.0-0' }}</span></div>
              </div>
            }
            @if (hasFilters()) { <button type="button" class="reset" (click)="resetAll()"><mat-icon aria-hidden="true">restart_alt</mat-icon>Clear all filters</button> }
            <button type="button" class="btn btn-primary show-results" (click)="showResults()">Show {{ filtered().length }} courses</button>
          </div>
        </aside>

        <div class="results" #courseResults tabindex="-1" role="region" aria-label="Course results">
          <div class="results-head">
            <span class="result-count" role="status" aria-live="polite">
              @if (loading()) { Loading courses... }
              @else if (!loadError()) { {{ filtered().length }} course{{ filtered().length === 1 ? '' : 's' }} }
            </span>
            <label class="sort-control"><span>Sort by</span>
              <select aria-label="Sort courses" [ngModel]="sort()" (ngModelChange)="sort.set($event)">
                <option value="recommended">Recommended</option><option value="title-asc">Title: A to Z</option><option value="title-desc">Title: Z to A</option>
              </select>
            </label>
          </div>

          @if (loadError()) {
            <div class="results-state" role="alert"><mat-icon aria-hidden="true">cloud_off</mat-icon><h2>Courses could not be loaded.</h2>
              <button type="button" class="btn btn-ghost" (click)="loadCourses()"><mat-icon aria-hidden="true">refresh</mat-icon>Try again</button>
            </div>
          } @else if (!loading() && !filtered().length) {
            <div class="results-state"><mat-icon aria-hidden="true">search_off</mat-icon><h2>No courses found.</h2>
              @if (hasFilters()) { <button type="button" class="btn btn-ghost" (click)="resetAll()">Clear filters</button> }
            </div>
          } @else if (!loading()) {
            <div class="courses" data-style="classic">
              @for (c of filtered(); track c.id) {
                <a class="card" data-style="classic" [routerLink]="['/courses', c.slug]">
                  <div class="thumb" [class.thumb-photo]="c.imageUrl">
                    @if (c.imageUrl) {
                      <img class="thumb-img" [src]="c.imageUrl" [alt]="c.title" loading="lazy" />
                      <span class="thumb-shade"></span><span class="tag" *ngIf="c.tag">{{ c.tag }}</span>
                    } @else {
                      <div class="thumb-fill" [attr.data-tone]="c.tone"><div class="glyph">{{ c.glyph }}</div><span class="tag" *ngIf="c.tag">{{ c.tag }}</span></div>
                    }
                  </div>
                  <div class="body">
                    <div class="meta-row"><span class="pill">{{ c.category }}</span></div>
                    <h3>{{ c.title }}</h3><p>{{ c.cardText }}</p>
                    <div class="footer"><span class="price">{{ c.priceLabel }}</span><span class="duration">{{ c.durationLabel }}</span></div>
                  </div>
                </a>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .catalogue-header { padding: 24px 0; }
    .breadcrumb { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; font-size: 12px; color: var(--ink-3); }
    .breadcrumb a:hover { color: var(--primary); text-decoration: underline; }
    .catalogue-heading { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 360px); align-items: center; gap: 24px; margin-top: 18px; padding-bottom: 24px; border-bottom: 1px solid var(--line); }
    h1 { font-family: var(--f-display); font-size: 38px; font-weight: 500; line-height: 1.2; letter-spacing: 0; margin: 0 0 8px; }
    .catalogue-heading p { color: var(--ink-2); font-size: 16px; line-height: 1.6; margin: 0; }
    .catalogue-heading em { color: var(--gold-deep); font-weight: 400; }
    .course-search { display: grid; grid-template-columns: 20px minmax(0, 1fr) 28px; align-items: center; gap: 10px; min-height: 46px; padding: 6px 10px 6px 14px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); }
    .course-search:focus-within { border-color: var(--primary); outline: 1px solid var(--primary); }
    .course-search > mat-icon { color: var(--ink-3); font-size: 20px; width: 20px; height: 20px; }
    .course-search input { width: 100%; min-width: 0; border: 0; outline: none; background: transparent; font: inherit; font-size: 14px; color: var(--ink); }
    .course-search input::-webkit-search-cancel-button { -webkit-appearance: none; }
    .icon-button { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; background: transparent; color: var(--ink-2); border-radius: 4px; }
    .icon-button mat-icon { width: 18px; height: 18px; font-size: 18px; }
    .icon-button:hover { background: var(--bg-2); }
    .catalogue-section { padding-top: 0; }
    .catalogue { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 32px; align-items: start; }
    .filters { position: sticky; top: 96px; min-width: 0; }
    .filters-body { display: flex; flex-direction: column; gap: 16px; max-height: calc(100dvh - 120px); overflow-y: auto; }
    .filter-block { border: 1px solid var(--line); border-radius: 8px; padding: 18px; background: var(--bg); }
    .filter-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
    .filter-head h2 { font-family: var(--f-display); font-size: 15px; font-weight: 500; letter-spacing: 0; margin: 0; }
    .clear { background: none; border: 0; color: var(--gold-deep); font-size: 12px; padding: 0; }
    .check { display: flex; align-items: center; gap: 9px; padding: 8px 0; font-size: 13px; line-height: 1.5; color: var(--ink-2); cursor: pointer; }
    .check input { accent-color: var(--primary); width: 15px; height: 15px; flex-shrink: 0; margin: 0; }
    .check span:first-of-type { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .check .count { font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .muted { color: var(--ink-3); font-size: 13px; margin: 4px 0 0; }
    .price-val { font-family: var(--f-mono); font-size: 12px; color: var(--primary); white-space: nowrap; }
    .range { width: 100%; accent-color: var(--primary); margin: 4px 0; }
    .range-labels { display: flex; justify-content: space-between; font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .reset { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 8px; border: 0; background: transparent; color: var(--ink-2); font-size: 13px; }
    .reset mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .mobile-filter-toggle, .show-results { display: none; }
    .results { min-width: 0; scroll-margin-top: 96px; }
    .results-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; min-height: 40px; margin-bottom: 18px; }
    .result-count { font-size: 13px; color: var(--ink-2); }
    .sort-control { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--ink-3); }
    .sort-control select { min-height: 40px; width: 158px; max-width: 100%; padding: 7px 10px; font: inherit; font-size: 13px; color: var(--ink); border: 1px solid var(--line); border-radius: 6px; background: var(--bg); }
    .results-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; min-height: 260px; padding: 32px 16px; text-align: center; color: var(--ink-3); }
    .results-state > mat-icon { font-size: 32px; width: 32px; height: 32px; }
    .results-state h2 { font-size: 18px; font-weight: 500; letter-spacing: 0; color: var(--ink-2); }
    .results-state .btn { gap: 8px; }
    .courses { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
    a:focus-visible, button:focus-visible, select:focus-visible, input[type=checkbox]:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
    @media (max-width: 1100px) { .courses { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 900px) {
      .catalogue { grid-template-columns: minmax(0, 1fr); gap: 16px; }
      .filters { position: static; }
      .mobile-filter-toggle { display: flex; align-items: center; gap: 10px; min-height: 44px; width: 100%; padding: 9px 14px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); font-size: 14px; text-align: left; }
      .mobile-filter-toggle mat-icon { font-size: 20px; width: 20px; height: 20px; }
      .expand-icon { margin-left: auto; }
      .filters-body { display: none; max-height: none; overflow: visible; margin-top: 12px; }
      .filters.is-open .filters-body { display: flex; }
      .show-results { display: flex; }
    }
    @media (max-width: 700px) {
      .catalogue-heading { grid-template-columns: minmax(0, 1fr); gap: 20px; }
      h1 { font-size: 32px; }
      .course-search { width: 100%; }
    }
    @media (max-width: 640px) { .courses { grid-template-columns: minmax(0, 1fr); } }
  `],
})
export class CoursesComponent implements OnInit {
  @ViewChild('courseResults') private courseResults?: ElementRef<HTMLElement>;
  private catalog = inject(CatalogService);
  private destroyRef = inject(DestroyRef);
  private courseRequest?: Subscription;
  private configuredCategories = signal<ApiCategory[]>([]);

  loading = signal(true);
  loadError = signal(false);
  allCourses = signal<CourseCard[]>([]);
  selectedCategories = signal<string[]>([]);
  query = signal('');
  sort = signal<CourseSort>('recommended');
  maxPrice = signal(0);
  filtersOpen = signal(false);
  categories = computed(() => catalogueCategories(this.configuredCategories(), this.allCourses()));
  hasPublicPrices = computed(() => this.allCourses().some(isPubliclyPriced));
  priceMaximum = computed(() => Math.max(50, Math.ceil(Math.max(0, ...this.allCourses().filter(isPubliclyPriced).map(course => course.price)) / 50) * 50));
  hasFilters = computed(() => !!this.query().trim() || this.selectedCategories().length > 0 || (this.hasPublicPrices() && this.maxPrice() < this.priceMaximum()));
  filtered = computed(() => filterCatalogue(this.allCourses(), {
    query: this.query(), categories: this.selectedCategories(), maxPrice: this.maxPrice(), sort: this.sort(),
  }));

  ngOnInit() {
    this.catalog.categories().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: categories => this.configuredCategories.set(categories),
      error: () => this.configuredCategories.set([]),
    });
    this.loadCourses();
  }

  loadCourses() {
    this.courseRequest?.unsubscribe();
    this.loading.set(true);
    this.loadError.set(false);
    this.courseRequest = this.catalog.courses().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: list => { this.allCourses.set(list); this.maxPrice.set(this.priceMaximum()); this.loading.set(false); },
      error: () => { this.loadError.set(true); this.loading.set(false); },
    });
  }

  toggleCategory(name: string) {
    this.selectedCategories.update(current => current.includes(name) ? current.filter(category => category !== name) : [...current, name]);
  }
  clearCategories() { this.selectedCategories.set([]); }
  resetAll() { this.query.set(''); this.selectedCategories.set([]); this.maxPrice.set(this.priceMaximum()); }
  showResults() {
    this.filtersOpen.set(false);
    if (typeof requestAnimationFrame !== 'function') return;
    requestAnimationFrame(() => {
      const results = this.courseResults?.nativeElement;
      if (!results?.isConnected) return;
      results.scrollIntoView({ block: 'start', behavior: 'instant' });
      results.focus({ preventScroll: true });
    });
  }
}
