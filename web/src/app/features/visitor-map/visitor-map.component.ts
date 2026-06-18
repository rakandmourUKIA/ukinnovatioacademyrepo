import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';
import { CustomSectionsComponent } from '../../shared/custom-sections.component';
import { SafeHtmlPipe } from '../../shared/safe-html.pipe';

const SCRIPT_SRC = 'https://mapmyvisitors.com/map.js?d=Bbpo_GrIW1glL74OoRRIHWOlNTDJ0OUpqwyEYyLyQFw&cl=ffffff&w=a';
const SCRIPT_ID = 'mapmyvisitors';

const DEFAULTS: Record<string, string> = {
  'intro.eyebrow': 'Live Visitor Map',
  'intro.titleLine1': 'A truly global',
  'intro.titleLine2': 'audience.',
  'intro.lead': 'UK Innovation Academy reaches learners, advisors and partners across every continent. The live map below plots, in real time, where visitors to ukinnovationacademy.co.uk are coming from.',
  'block.eyebrow': 'How to read the map',
  'block.title': 'Every dot is a real visit.',
  'block.body': 'Dots are placed at approximate visitor locations (derived from anonymised IP geolocation). The brighter the cluster, the more interest from that region. The map updates continuously as new visitors arrive — it is a candid snapshot of where the UKIA conversation is happening right now.',
  'cta.eyebrow': 'Engage with UKIA',
  'cta.titleLine1': 'Join the',
  'cta.titleLine2': 'global conversation.',
  'cta.body': 'Talk to us about programmes, advisory and partnerships in your region — anywhere our reach extends.',
  'cta.primaryLabel': 'Contact our team',
  'cta.primaryHref': '/contact',
  'cta.secondaryLabel': 'Global presence',
  'cta.secondaryHref': '/presence',
};

@Component({
  selector: 'app-visitor-map',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomSectionsComponent, SafeHtmlPipe],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">{{ c('intro.eyebrow') }}</span>
        <h1>
          <span class="rich-inline" [innerHTML]="c('intro.titleLine1') | safeHtml"></span>
          <span class="rich-inline" [innerHTML]="c('intro.titleLine2') | safeHtml"></span>
        </h1>
        <div class="rich-block" [innerHTML]="c('intro.lead') | safeHtml"></div>
      </div>
    </section>

    <section id="map" style="padding-top:0">
      <div class="wrap">
        <div class="map-card">
          <div class="map-head">
            <span class="eyebrow" style="color:var(--gold)">{{ c('block.eyebrow') }}</span>
            <h2 class="rich-inline" [innerHTML]="c('block.title') | safeHtml"></h2>
            <div class="rich-block map-body" [innerHTML]="c('block.body') | safeHtml"></div>
          </div>
          <div class="map-wrap" #mapWrap>
            <!-- The MapMyVisitors widget injects itself here. -->
          </div>
          <p class="map-credit">
            Map powered by
            <a href="https://www.mapmyvisitors.com/" target="_blank" rel="noopener">MapMyVisitors</a>.
          </p>
        </div>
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
    .page-intro { padding: clamp(48px, 7vw, 104px) 0 clamp(28px, 4vw, 48px); }
    .page-intro h1 { font-size: clamp(40px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 18px; font-weight: 400; max-width: 18ch; }
    .page-intro h1 em { font-style: italic; font-weight: 400; }
    .page-intro .rich-block { color: var(--ink-2); max-width: 70ch; font-size: 17px; line-height: 1.6; }

    .map-card {
      background: var(--ink);
      color: #fff;
      border-radius: 22px;
      padding: clamp(28px, 4vw, 52px);
      position: relative;
      overflow: hidden;
    }
    .map-card::before {
      content: ""; position: absolute;
      top: -30%; right: -10%;
      width: 55%; aspect-ratio: 1;
      background: radial-gradient(circle, color-mix(in oklab, var(--gold) 25%, transparent), transparent 65%);
      pointer-events: none;
    }
    .map-head { position: relative; margin-bottom: 28px; max-width: 60ch; }
    .map-head h2 {
      font-family: var(--f-display);
      font-size: clamp(24px, 2.6vw, 34px);
      letter-spacing: -0.02em;
      font-weight: 500;
      line-height: 1.12;
      margin: 14px 0 14px;
      color: #fff;
    }
    .map-head h2 em { font-style: italic; color: var(--gold); font-weight: 400; }
    .map-body { color: oklch(0.82 0.02 260); font-size: 15.5px; line-height: 1.6; }
    .map-body p { margin: 0 0 12px; }
    .map-body p:last-child { margin-bottom: 0; }

    .map-wrap {
      position: relative;
      background: #fff;
      border-radius: 14px;
      padding: 18px;
      min-height: 360px;
      overflow: hidden;
    }
    .map-wrap :is(img, canvas, iframe, div) { max-width: 100%; }

    .map-credit {
      font-family: var(--f-mono);
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: oklch(0.68 0.02 260);
      margin: 18px 0 0;
      text-align: right;
      position: relative;
    }
    .map-credit a { color: var(--gold); text-decoration: underline; }

    .cta-form { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
  `],
})
export class VisitorMapComponent implements OnInit, AfterViewInit, OnDestroy {
  private pages = inject(PageContentService);
  private content = signal<Record<string, string>>({});

  @ViewChild('mapWrap', { static: true }) mapWrap!: ElementRef<HTMLDivElement>;
  private scriptEl: HTMLScriptElement | null = null;

  c(key: string): string { return this.content()[key] ?? DEFAULTS[key] ?? ''; }

  ngOnInit() {
    this.pages.get('visitor-map').subscribe((c) => this.content.set(c));
  }

  ngAfterViewInit() {
    // Inject the third-party widget script into the dedicated container so the
    // map renders inside our styled card. The script self-installs once executed.
    const existing = document.getElementById(SCRIPT_ID);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = SCRIPT_SRC;
    this.scriptEl = script;
    this.mapWrap.nativeElement.appendChild(script);
  }

  ngOnDestroy() {
    if (this.scriptEl?.parentNode) this.scriptEl.parentNode.removeChild(this.scriptEl);
    const leftover = document.getElementById(SCRIPT_ID);
    if (leftover) leftover.remove();
  }
}
