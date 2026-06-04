import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title, Meta } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ContentPagesService, ContentPageDto } from '../../core/services/content-pages.service';
import { AnyBlock, parseBlocks } from '../../blocks/block-types';
import { BlockRendererComponent } from '../../blocks/block-renderer.component';

@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [CommonModule, RouterLink, BlockRendererComponent],
  template: `
    @if (loading()) {
      <section class="cp-state"><div class="wrap"><p class="muted">Loading…</p></div></section>
    } @else if (!page()) {
      <section class="cp-state">
        <div class="wrap">
          <span class="eyebrow">Not found</span>
          <h1>This page could not be found.</h1>
          <p>The page may have been removed, renamed, or is still a draft. <a routerLink="/">Back to home</a>.</p>
        </div>
      </section>
    } @else {
      @for (b of blocks(); track b.id) {
        <app-block-renderer [block]="b" />
      }
    }
  `,
  styles: [`
    .cp-state { padding: clamp(48px, 7vw, 104px) 0; }
    .cp-state h1 { font-family: var(--f-display); font-size: clamp(32px, 4vw, 56px); margin: 18px 0 12px; }
    .cp-state p { color: var(--ink-2); }
    .muted { color: var(--ink-3); }
  `],
})
export class ContentPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private pages = inject(ContentPagesService);
  private titleSrv = inject(Title);
  private meta = inject(Meta);

  loading = signal(true);
  page = signal<ContentPageDto | null>(null);
  blocks = signal<AnyBlock[]>([]);

  ngOnInit() {
    // Two ways to drive this component:
    //   1. As a dynamic /p/:slug route — slug comes from the URL parameter
    //   2. As a fixed migrated route (e.g. /about) — slug comes from route data
    // The migrated routes set { data: { fixedSlug: 'about' } } in app.routes.ts so
    // existing URLs like /about keep working while the content lives in ContentPage.
    const fixedSlug = this.route.snapshot.data['fixedSlug'] as string | undefined;

    if (fixedSlug) {
      this.fetch(fixedSlug);
    } else {
      this.route.paramMap.subscribe((p) => this.fetch(p.get('slug') || ''));
    }
  }

  private fetch(slug: string) {
    this.loading.set(true);
    this.page.set(null);
    this.blocks.set([]);
    this.pages.bySlug(slug).subscribe({
      next: (page) => {
        this.page.set(page);
        this.blocks.set(parseBlocks(page.blocksJson));
        if (page.seoTitle) this.titleSrv.setTitle(page.seoTitle);
        else this.titleSrv.setTitle(page.title);
        if (page.seoDescription) {
          this.meta.updateTag({ name: 'description', content: page.seoDescription });
        }
        this.loading.set(false);
      },
      error: () => { this.page.set(null); this.loading.set(false); },
    });
  }
}
