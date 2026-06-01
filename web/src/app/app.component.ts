import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { SiteFooterComponent } from './layout/site-footer.component';
import { SiteHeaderComponent } from './layout/site-header.component';
import { PreviewBannerComponent } from './shared/preview-banner.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent, PreviewBannerComponent],
  template: `
    @if (showPublicChrome()) {
      <app-preview-banner />
      <app-site-header />
    }
    <main>
      <router-outlet />
    </main>
    @if (showPublicChrome()) {
      <app-site-footer />
    }
  `,
})
export class AppComponent {
  private router = inject(Router);

  private url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  showPublicChrome = computed(() => !this.url().startsWith('/admin'));
}
