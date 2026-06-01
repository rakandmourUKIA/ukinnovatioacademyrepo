import { Component, computed, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { PageContentService } from '../core/services/page-content.service';

/**
 * Renders a fixed yellow strip at the top of public pages when the URL
 * includes `?preview=1`, so the admin previewing unsaved edits never
 * mistakes the preview tab for the live site.
 */
@Component({
  selector: 'app-preview-banner',
  standalone: true,
  template: `
    @if (active()) {
      <div class="bar">
        <span class="dot"></span>
        <span><b>Preview mode</b> — showing your unsaved edits. Save in the admin tab to publish.</span>
        <button type="button" (click)="exit()">Exit preview</button>
      </div>
    }
  `,
  styles: [`
    .bar {
      position: sticky; top: 0; z-index: 100;
      display: flex; align-items: center; gap: 12px;
      background: #fff4cc;
      color: #5a4400;
      border-bottom: 1px solid #e6c956;
      padding: 9px 16px;
      font-family: var(--f-mono, ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.04em;
    }
    .dot {
      width: 9px; height: 9px; border-radius: 50%;
      background: #d99000;
      box-shadow: 0 0 0 4px rgba(217, 144, 0, 0.18);
      animation: pulse 1.6s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; } 50% { opacity: 0.5; }
    }
    button {
      margin-left: auto;
      background: #5a4400; color: #fff;
      border: 0; border-radius: 6px;
      padding: 6px 12px;
      font: inherit; cursor: pointer;
    }
    button:hover { background: #3d2e00; }
  `],
})
export class PreviewBannerComponent {
  private router = inject(Router);

  // Re-evaluate active() on every navigation so SPA route changes still show the bar.
  private url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  active = computed(() => {
    void this.url();
    return PageContentService.isPreviewActive();
  });

  exit() {
    // Tidy up any stashed admin preview values so they can't leak to a future visit.
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith('preview:')) localStorage.removeItem(k);
    }
    const u = new URL(window.location.href);
    u.searchParams.delete('preview');
    window.location.replace(u.toString());
  }
}
