import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  template: `
    <footer>
      <div class="container footer-inner">
        <span>UK Innovation Academy</span>
        <span>Professional development programmes for modern teams.</span>
      </div>
    </footer>
  `,
  styles: [`
    footer {
      border-top: 1px solid var(--line);
      color: var(--muted);
      padding: 28px 0;
    }

    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: space-between;
    }
  `]
})
export class SiteFooterComponent {}
