import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService, PublicPerson } from '../../core/services/catalog.service';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Our People',
  'intro.titleLine1': 'Our team',
  'intro.titleLine2': 'premium professionals from every domain.',
  'intro.lead': 'A multidisciplinary team of senior practitioners drawn from executive leadership, strategy, technology, and academia — selected for depth, impact, and the breadth of sectors they have shaped.',
  'block.eyebrow': 'The collective',
  'block.title': 'Built around an idea: every engagement is led by people who have actually done the work.',
  'block.body': 'From government and multinational corporations to high-growth ventures and academic institutions, our team brings together decades of cross-sector experience. Each member contributes a distinct discipline — and together they form the depth that underpins every UKIA programme, advisory mandate, and transformation engagement.',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Work with',
  'cta.titleLine2': 'our team.',
  'cta.body': 'Talk to us about bespoke programmes, advisory mandates, and institutional partnerships across all service areas.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'Why partner with UKIA',
  'cta.secondaryHref': '/partner',
};

@Component({
  selector: 'app-our-people',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomSectionsComponent, SafeHtmlPipe],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <div class="intro-grid">
          <div class="intro-copy">
            <span class="eyebrow">{{ c('intro.eyebrow') }}</span>
            <h1>
              <span class="rich-inline" [innerHTML]="c('intro.titleLine1') | safeHtml"></span>
              <span class="rich-inline" [innerHTML]="c('intro.titleLine2') | safeHtml"></span>
            </h1>
            <div class="rich-block" [innerHTML]="c('intro.lead') | safeHtml"></div>
          </div>
          <div class="team-block">
            <span class="eyebrow" style="color:var(--gold)">{{ c('block.eyebrow') }}</span>
            <h2 class="rich-inline" [innerHTML]="c('block.title') | safeHtml"></h2>
            <div class="rich-block team-body" [innerHTML]="c('block.body') | safeHtml"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="team" style="padding-top:0">
      <div class="wrap">
        @if (loading()) {
          <p class="muted">Loading team…</p>
        } @else if (people().length === 0) {
          <div class="empty">Team members will appear here once added in the admin.</div>
        } @else {
          <div class="people">
            @for (p of people(); track p.id) {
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

    <section id="signup" style="padding-top:0">
      <div class="wrap">
        <div class="cta-strip">
          <div>
            <span class="eyebrow" style="color:var(--gold)">{{ c('cta.eyebrow') }}</span>
            <h2 style="margin-top:18px">
              <span class="rich-inline" [innerHTML]="c('cta.titleLine1') | safeHtml"></span>
              <span class="rich-inline" [innerHTML]="c('cta.titleLine2') | safeHtml"></span>
            </h2>
            <div class="rich-block" [innerHTML]="c('cta.body') | safeHtml"></div>
          </div>
          <div class="cta-form">
            <a class="btn btn-gold btn-lg" [routerLink]="c('cta.primaryHref')">{{ c('cta.primaryLabel') }}</a>
            <a class="btn btn-ghost btn-lg" [routerLink]="c('cta.secondaryHref')" style="border-color:rgba(255,255,255,0.25);color:#fff">{{ c('cta.secondaryLabel') }}</a>
          </div>
        </div>
      </div>
    </section>

    <app-custom-sections [data]="c('_sections')" />
  `,
  styles: [`
    .page-intro { padding: clamp(36px, 5vw, 72px) 0 clamp(20px, 3vw, 36px); }
    .intro-grid {
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      gap: clamp(28px, 4vw, 56px);
      align-items: start;
    }
    @media (max-width: 900px) { .intro-grid { grid-template-columns: 1fr; gap: 24px; } }
    .intro-copy h1 { font-size: clamp(40px, 5vw, 64px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 700; max-width: 22ch; }
    .intro-copy h1 em { font-style: italic; font-weight: 400; }
    .intro-copy .rich-block { color: var(--ink-2); max-width: 60ch; font-size: 17px; line-height: 1.6; }

    .team-block {
      background: var(--bg-2);
      border: 1px solid var(--line-2);
      border-radius: 18px;
      padding: clamp(28px, 3vw, 40px);
      display: grid;
      gap: 14px;
    }
    .team-block h2 {
      font-family: var(--f-display);
      font-size: clamp(22px, 2.5vw, 30px);
      line-height: 1.2;
      letter-spacing: -0.02em;
      font-weight: 700;
      margin: 0;
    }
    .team-body { color: var(--ink-2); font-size: 15.5px; line-height: 1.6; }

    .people {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }
    @media (max-width: 1000px) { .people { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px) { .people { grid-template-columns: 1fr; } }

    .person {
      background: var(--bg);
      border: 1px solid var(--line);
      border-radius: 16px;
      overflow: hidden;
      display: flex; flex-direction: column;
      transition: transform 0.22s cubic-bezier(.3,.7,.4,1), box-shadow 0.22s, border-color 0.22s;
    }
    .person:hover {
      transform: translateY(-3px);
      border-color: var(--gold);
      box-shadow: 0 28px 56px -32px rgba(20,30,80,0.22);
    }

    .photo {
      aspect-ratio: 4 / 3;
      position: relative;
      background: linear-gradient(160deg, oklch(0.24 0.07 260), oklch(0.14 0.04 260));
      overflow: hidden;
    }
    .photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .photo-fallback {
      position: absolute; inset: 0;
      display: grid; place-items: center;
      font-family: var(--f-display);
      font-size: 56px; font-weight: 500;
      letter-spacing: -0.03em;
      color: var(--gold);
      opacity: 0.85;
    }

    .person-body { padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 10px; }
    .person-body h3 {
      font-family: var(--f-display);
      font-size: 20px; font-weight: 500;
      letter-spacing: -0.015em; line-height: 1.2;
      margin: 0;
    }
    .role {
      font-family: var(--f-mono);
      font-size: 10.5px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--gold-deep);
    }
    .person-body p {
      color: var(--ink-2);
      font-size: 14.5px;
      line-height: 1.55;
      margin: 0;
    }
    .bio {
      display: -webkit-box;
      -webkit-line-clamp: 5;
      line-clamp: 5;
      -webkit-box-orient: vertical;
      overflow: hidden;
      transition: max-height 0.25s ease;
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

    .empty {
      border: 1px dashed var(--line);
      border-radius: 14px;
      padding: 56px;
      text-align: center;
      color: var(--ink-3);
    }
    .muted { color: var(--ink-3); }

    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class OurPeopleComponent implements OnInit {
  private catalog = inject(CatalogService);
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});

  loading = signal(true);
  people = signal<PublicPerson[]>([]);
  expandedId = signal<string | null>(null);

  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }

  /** Accordion behaviour: clicking an open card closes it, clicking another swaps. */
  toggle(id: string): void {
    this.expandedId.update((current) => (current === id ? null : id));
  }

  /** Don't render the toggle for genuinely short bios — they already fit in 5 lines. */
  needsToggle(bio: string | null | undefined): boolean {
    return !!bio && bio.length > 320;
  }

  initials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  ngOnInit() {
    this.pages.get('our-people').subscribe((c) => this.content.set(c));
    this.catalog.people().subscribe({
      next: (list) => { this.people.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
