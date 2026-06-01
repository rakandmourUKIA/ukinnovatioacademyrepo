import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService, CourseCard, ApiCategory } from '../../core/services/catalog.service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Course catalogue</span>
        <h1>Accredited programmes across <em>every discipline</em>.</h1>
        <p>Filter by category and budget. Every course leads to a credential you can put on your CV.</p>
      </div>
    </section>

    <section>
      <div class="wrap catalogue">
        <!-- FILTER SIDEBAR -->
        <aside class="filters">
          <div class="filter-block">
            <div class="filter-head">
              <h3>Category</h3>
              <button class="clear" *ngIf="selectedCategories().length" (click)="clearCategories()">Clear</button>
            </div>
            <label class="check" *ngFor="let cat of categories()">
              <input
                type="checkbox"
                [checked]="selectedCategories().includes(cat.name)"
                (change)="toggleCategory(cat.name)"
              />
              <span>{{ cat.name }}</span>
              <span class="count">{{ countForCategory(cat.name) }}</span>
            </label>
            <p *ngIf="categories().length === 0" class="muted">No categories yet.</p>
          </div>

          <div class="filter-block">
            <div class="filter-head">
              <h3>Max price</h3>
              <span class="price-val">£{{ maxPrice() | number:'1.0-0' }}</span>
            </div>
            <input
              type="range"
              [min]="priceBounds().min"
              [max]="priceBounds().max"
              step="50"
              [ngModel]="maxPrice()"
              (ngModelChange)="maxPrice.set($event)"
              class="range"
            />
            <div class="range-labels">
              <span>£{{ priceBounds().min | number:'1.0-0' }}</span>
              <span>£{{ priceBounds().max | number:'1.0-0' }}</span>
            </div>
          </div>

          <button class="btn btn-ghost reset" (click)="resetAll()">Reset all filters</button>
        </aside>

        <!-- RESULTS -->
        <div class="results">
          <div class="results-head">
            <span>{{ filtered().length }} course{{ filtered().length === 1 ? '' : 's' }}</span>
          </div>

          @if (loading()) {
            <p class="muted">Loading courses…</p>
          } @else if (filtered().length === 0) {
            <div class="empty">No courses match these filters.</div>
          } @else {
            <div class="courses" data-style="classic">
              <a *ngFor="let c of filtered()" class="card" data-style="classic" [routerLink]="['/courses', c.slug]">
                <div class="thumb" [class.thumb-photo]="c.imageUrl">
                  @if (c.imageUrl) {
                    <img class="thumb-img" [src]="c.imageUrl" [alt]="c.title" />
                    <span class="thumb-shade"></span>
                    <span class="tag" *ngIf="c.tag">{{ c.tag }}</span>
                  } @else {
                    <div class="thumb-fill" [attr.data-tone]="c.tone">
                      <div class="glyph">{{ c.glyph }}</div>
                      <span class="tag" *ngIf="c.tag">{{ c.tag }}</span>
                    </div>
                  }
                </div>
                <div class="body">
                  <div class="meta-row">
                    <span class="pill">{{ c.category }}</span>
                  </div>
                  <h3>{{ c.title }}</h3>
                  <p>{{ c.cardText }}</p>
                  <div class="footer">
                    <span class="price">{{ c.priceLabel }}</span>
                    <span class="duration">{{ c.durationLabel }}</span>
                  </div>
                </div>
              </a>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-intro { padding: clamp(40px, 6vw, 88px) 0 clamp(24px, 3vw, 40px); }
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 16ch; }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 60ch; font-size: 17px; margin: 0; }

    .catalogue { display: grid; grid-template-columns: 264px 1fr; gap: clamp(28px, 4vw, 56px); align-items: start; }
    @media (max-width: 900px) { .catalogue { grid-template-columns: 1fr; } }

    .filters { position: sticky; top: 96px; display: flex; flex-direction: column; gap: 28px; }
    @media (max-width: 900px) { .filters { position: static; } }
    .filter-block { border: 1px solid var(--line); border-radius: 14px; padding: 20px; background: var(--bg); }
    .filter-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 14px; }
    .filter-head h3 { font-family: var(--f-display); font-size: 15px; font-weight: 500; letter-spacing: -0.01em; margin: 0; }
    .clear { background: none; border: 0; color: var(--gold-deep); font-size: 12px; cursor: pointer; padding: 0; }
    .check { display: flex; align-items: center; gap: 10px; padding: 7px 0; font-size: 14px; color: var(--ink-2); cursor: pointer; }
    .check input { accent-color: var(--primary); width: 15px; height: 15px; }
    .check span:first-of-type { flex: 1; }
    .check .count { font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .muted { color: var(--ink-3); font-size: 13px; margin: 4px 0 0; }
    .price-val { font-family: var(--f-mono); font-size: 13px; color: var(--primary); }
    .range { width: 100%; accent-color: var(--primary); margin: 4px 0; }
    .range-labels { display: flex; justify-content: space-between; font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); }
    .reset { width: 100%; }
    .results-head { font-family: var(--f-mono); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 20px; }
    .empty { border: 1px dashed var(--line); border-radius: 14px; padding: 48px; text-align: center; color: var(--ink-3); }
    .courses { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
    @media (max-width: 1100px) { .courses { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 640px) { .courses { grid-template-columns: 1fr; } }
  `],
})
export class CoursesComponent implements OnInit {
  private catalog = inject(CatalogService);

  loading = signal(true);
  allCourses = signal<CourseCard[]>([]);
  categories = signal<ApiCategory[]>([]);
  selectedCategories = signal<string[]>([]);
  maxPrice = signal<number>(10000);

  priceBounds = computed(() => {
    const prices = this.allCourses().map((c) => c.price);
    if (!prices.length) return { min: 0, max: 5000 };
    const min = Math.floor(Math.min(...prices) / 50) * 50;
    const max = Math.ceil(Math.max(...prices) / 50) * 50;
    return { min, max: max === min ? min + 50 : max };
  });

  filtered = computed(() => {
    const cats = this.selectedCategories();
    const cap = this.maxPrice();
    return this.allCourses().filter(
      (c) => (cats.length === 0 || cats.includes(c.category)) && c.price <= cap,
    );
  });

  ngOnInit() {
    this.catalog.categories().subscribe({
      next: (c) => this.categories.set(c),
      error: () => this.categories.set([]),
    });
    this.catalog.courses().subscribe({
      next: (list) => {
        this.allCourses.set(list);
        this.maxPrice.set(this.priceBounds().max);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  countForCategory(name: string): number {
    return this.allCourses().filter((c) => c.category === name).length;
  }

  toggleCategory(name: string) {
    const current = this.selectedCategories();
    this.selectedCategories.set(
      current.includes(name) ? current.filter((n) => n !== name) : [...current, name],
    );
  }

  clearCategories() {
    this.selectedCategories.set([]);
  }

  resetAll() {
    this.selectedCategories.set([]);
    this.maxPrice.set(this.priceBounds().max);
  }
}
