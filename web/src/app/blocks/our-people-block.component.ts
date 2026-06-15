import { Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CatalogService, PublicPerson } from '../core/services/catalog.service';
import { SafeHtmlPipe } from '../shared/safe-html.pipe';
import { OurPeopleContent } from './block-types';

/**
 * Live team-card grid block. Pulls people from CatalogService.people() and
 * renders the same card design as the original /our-people page.
 */
@Component({
  selector: 'app-our-people-block',
  standalone: true,
  imports: [CommonModule, SafeHtmlPipe],
  template: `
    <section class="opb">
      <div class="wrap">
        @if (data?.eyebrow || data?.titleLine1) {
          <header class="opb-head">
            @if (data?.eyebrow) { <span class="eyebrow">{{ data?.eyebrow }}</span> }
            <h2>
              <span class="rich-inline" [innerHTML]="data?.titleLine1 | safeHtml"></span>
              @if (data?.titleLine2) {
                <span class="rich-inline opb-accent" [innerHTML]="data?.titleLine2 | safeHtml"></span>
              }
            </h2>
            @if (data?.lead) {
              <div class="rich-block opb-lead" [innerHTML]="data?.lead | safeHtml"></div>
            }
          </header>
        }

        @if (loading()) {
          <p class="muted">Loading team…</p>
        } @else if (visible().length === 0) {
          <div class="empty">Team members will appear here once added in the admin.</div>
        } @else {
          <div class="people">
            @for (p of visible(); track p.id) {
              <article class="person">
                <div class="photo">
                  @if (p.imageUrl) {
                    <img [src]="p.imageUrl" [alt]="p.name" />
                  } @else {
                    <div class="photo-fallback">{{ initials(p.name) }}</div>
                  }
                </div>
                <div class="person-body">
                  <h3>{{ p.name }}</h3>
                  @if (p.role) { <span class="role">{{ p.role }}</span> }
                  <p class="bio" [class.expanded]="expandedId() === p.id">{{ p.bio }}</p>
                  @if (needsToggle(p.bio)) {
                    <button
                      type="button"
                      class="bio-toggle"
                      (click)="toggle(p.id)"
                      [attr.aria-expanded]="expandedId() === p.id"
                    >
                      {{ expandedId() === p.id ? 'See less' : 'See more' }}
                    </button>
                  }
                </div>
              </article>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .opb { padding: clamp(28px, 4vw, 56px) 0; }
    .opb-head { margin-bottom: clamp(28px, 4vw, 48px); }
    .opb-head h2 {
      font-family: var(--f-display);
      font-size: clamp(28px, 3.5vw, 40px);
      line-height: 1.15; letter-spacing: -0.02em; font-weight: 700;
      margin: 12px 0 14px; max-width: 26ch;
    }
    .opb-accent { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .opb-lead { color: var(--ink-2); font-size: 14.5px; line-height: 1.6; }
    .opb-lead p { margin: 0 0 10px; }
    .opb-lead p:last-child { margin-bottom: 0; }

    /* Two-column header: title on the left, supporting lead text on the right —
       so the right half of the page isn't left empty above the team grid. */
    @media (min-width: 900px) {
      .opb-head {
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        column-gap: clamp(40px, 5vw, 80px);
        row-gap: 8px;
        align-items: center;
      }
      .opb-head .eyebrow { grid-column: 1; grid-row: 1; align-self: end; }
      .opb-head h2 { grid-column: 1; grid-row: 2; max-width: 18ch; margin: 0; }
      .opb-head .opb-lead {
        grid-column: 2; grid-row: 1 / 3;
        align-self: center;
        max-width: 56ch;
        font-size: clamp(13px, 1.05vw, 15px);
      }
    }

    .people {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px;
    }
    @media (max-width: 1000px) { .people { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px) { .people { grid-template-columns: 1fr; } }

    .person {
      background: var(--bg); border: 1px solid var(--line);
      border-radius: 16px; overflow: hidden;
      display: flex; flex-direction: column;
      transition: transform 0.22s, border-color 0.22s, box-shadow 0.22s;
    }
    .person:hover { transform: translateY(-3px); border-color: var(--gold); box-shadow: 0 28px 56px -32px rgba(20,30,80,0.22); }

    .photo {
      aspect-ratio: 4 / 3;
      background: linear-gradient(160deg, oklch(0.24 0.07 260), oklch(0.14 0.04 260));
      position: relative; overflow: hidden;
    }
    .photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .photo-fallback {
      position: absolute; inset: 0; display: grid; place-items: center;
      font-family: var(--f-display); font-size: 56px; font-weight: 500;
      color: var(--gold); opacity: 0.85;
    }

    .person-body { padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 10px; }
    .person-body h3 { font-family: var(--f-display); font-size: 20px; font-weight: 500; letter-spacing: -0.015em; line-height: 1.2; margin: 0; }
    .role { font-family: var(--f-mono); font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gold-deep); }
    .person-body p { color: var(--ink-2); font-size: 14.5px; line-height: 1.55; margin: 0; }
    .bio {
      display: -webkit-box;
      -webkit-line-clamp: 5;
      line-clamp: 5;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .bio.expanded {
      display: block;
      -webkit-line-clamp: unset;
      line-clamp: unset;
      overflow: visible;
    }
    .bio-toggle {
      align-self: flex-start;
      background: none;
      border: 0;
      padding: 0;
      margin-top: 2px;
      font-family: var(--f-mono);
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--gold-deep);
      cursor: pointer;
    }
    .bio-toggle:hover { color: var(--primary); }
    .bio-toggle:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 3px;
      border-radius: 2px;
    }

    .empty { border: 1px dashed var(--line); border-radius: 14px; padding: 56px; text-align: center; color: var(--ink-3); }
    .muted { color: var(--ink-3); }
  `],
})
export class OurPeopleBlockComponent implements OnInit {
  @Input() data?: OurPeopleContent;

  private catalog = inject(CatalogService);
  private all = signal<PublicPerson[]>([]);
  loading = signal(true);
  expandedId = signal<string | null>(null);

  visible = computed(() => {
    const limit = this.data?.limit;
    const list = this.all();
    return limit && limit > 0 ? list.slice(0, limit) : list;
  });

  /** Accordion: clicking an open card closes it; clicking another swaps. */
  toggle(id: string): void {
    this.expandedId.update((current) => (current === id ? null : id));
  }

  /** Don't render the toggle for genuinely short bios — they already fit in 5 lines. */
  needsToggle(bio: string | null | undefined): boolean {
    return !!bio && bio.length > 320;
  }

  ngOnInit() {
    this.catalog.people().subscribe({
      next: (p) => { this.all.set(p); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  initials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
}
