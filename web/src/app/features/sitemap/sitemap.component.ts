import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';
import { Subscription } from 'rxjs';
import { Sitemap, SitemapService } from '../../core/services/sitemap.service';
import { groupSitemapCourses } from './sitemap.helpers';

@Component({
  selector: 'app-sitemap',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="sitemap wrap">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a routerLink="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Sitemap</span></nav>
      <header class="page-head">
        <h1>Sitemap</h1>
        <a href="/sitemap.xml" class="xml-link"><mat-icon aria-hidden="true">code</mat-icon>XML sitemap</a>
      </header>

      @if (loading()) {
        <p class="state" role="status">Loading sitemap...</p>
      } @else if (failed()) {
        <div class="state" role="alert"><p>The sitemap could not be loaded.</p><button class="btn btn-outline" type="button" (click)="load()"><mat-icon aria-hidden="true">refresh</mat-icon>Try again</button></div>
      } @else {
        <section aria-labelledby="pages-heading">
          <h2 id="pages-heading">Site pages <span>{{ data().pages.length }}</span></h2>
          <nav aria-label="Site pages"><ul class="page-links">
            @for (page of data().pages; track page.path) {
              <li><a [routerLink]="router.parseUrl(page.path)">{{ page.title }}<mat-icon aria-hidden="true">arrow_forward</mat-icon></a></li>
            }
          </ul></nav>
        </section>
        <section aria-labelledby="courses-heading" class="courses-section">
          <h2 id="courses-heading">Courses <span>{{ data().courses.length }}</span></h2>
          @if (groups().length) {
            <div class="course-groups">
              @for (group of groups(); track group.title) {
                <nav class="course-group" [attr.aria-label]="group.title + ' courses'">
                  <h3>{{ group.title }}</h3><ul>
                    @for (course of group.courses; track course.path) {
                      <li><a [routerLink]="router.parseUrl(course.path)">{{ course.title }}</a></li>
                    }
                  </ul>
                </nav>
              }
            </div>
          } @else { <p class="empty">No courses are currently available.</p> }
        </section>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .sitemap { padding-top: 32px; padding-bottom: 24px; }
    .breadcrumb { display: flex; flex-wrap: wrap; gap: 12px; font-size: 13px; color: var(--ink-3); }
    .breadcrumb a { color: var(--ink-2); }
    .page-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; padding: 28px 0 32px; border-bottom: 1px solid var(--line); }
    h1 { margin: 0; font-family: var(--f-display); font-size: 44px; font-weight: 500; line-height: 1.2; letter-spacing: 0; }
    .xml-link { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: var(--primary); }
    .xml-link mat-icon { font-size: 20px; width: 20px; height: 20px; }
    section { padding: 32px 0; }
    h2 { display: flex; align-items: center; gap: 12px; margin: 0 0 24px; font-family: var(--f-display); font-size: 24px; font-weight: 500; letter-spacing: 0; }
    h2 span { font-family: var(--f-body); font-size: 14px; font-weight: 400; color: var(--ink-3); }
    ul { list-style: none; padding: 0; margin: 0; }
    .page-links { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 32px; }
    .page-links li { min-width: 0; border-bottom: 1px solid var(--line); }
    .page-links a { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 0; color: var(--ink); font-size: 15px; line-height: 1.5; overflow-wrap: anywhere; }
    .page-links mat-icon { flex-shrink: 0; width: 18px; height: 18px; font-size: 18px; color: var(--ink-3); }
    .courses-section { border-top: 1px solid var(--line); }
    .course-groups { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 36px 40px; align-items: start; }
    .course-group { min-width: 0; }
    h3 { margin: 0 0 12px; font-size: 17px; line-height: 1.5; font-weight: 600; color: var(--primary); letter-spacing: 0; }
    .course-group li { border-bottom: 1px solid var(--line); }
    .course-group a { display: block; padding: 11px 0; font-size: 14px; color: var(--ink-2); line-height: 1.6; overflow-wrap: anywhere; }
    a:hover { color: var(--primary); text-decoration: underline; }
    a:focus-visible, button:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; }
    .state { padding: 40px 0; color: var(--ink-2); }
    .state button { gap: 8px; }
    .empty { color: var(--ink-3); }
    @media (max-width: 900px) { .page-links, .course-groups { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 560px) { h1 { font-size: 32px; } .page-head { padding: 24px 0; } .page-links, .course-groups { grid-template-columns: minmax(0, 1fr); } .sitemap { padding-top: 24px; } }
  `],
})
export class SitemapComponent implements OnInit, OnDestroy {
  readonly router = inject(Router);
  private api = inject(SitemapService);
  private title = inject(Title);
  private meta = inject(Meta);
  private request?: Subscription;
  private previousTitle = this.title.getTitle();
  private previousDescription = this.meta.getTag('name="description"')?.content;
  loading = signal(true);
  failed = signal(false);
  data = signal<Sitemap>({ pages: [], courses: [] });
  groups = computed(() => groupSitemapCourses(this.data().courses));

  ngOnInit() {
    this.title.setTitle('Sitemap | UK Innovation Academy');
    this.meta.updateTag({ name: 'description', content: 'Browse UK Innovation Academy pages and courses, organised by subject.' });
    this.load();
  }

  load() {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.failed.set(false);
    this.request = this.api.get().subscribe({
      next: data => { this.data.set(data); this.loading.set(false); },
      error: () => { this.failed.set(true); this.loading.set(false); },
    });
  }

  ngOnDestroy() {
    this.request?.unsubscribe();
    this.title.setTitle(this.previousTitle);
    if (this.previousDescription !== undefined) this.meta.updateTag({ name: 'description', content: this.previousDescription });
    else this.meta.removeTag('name="description"');
  }
}
