import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">Professional Training</p>
          <h1>Practical programmes for leadership, technology, and business change.</h1>
          <p class="lede">
            Build the skills your teams need with focused courses, clear outcomes, and real-world delivery.
          </p>
          <div class="actions">
            <a routerLink="/courses" class="button">View courses</a>
            <a routerLink="/contact" class="button secondary">Talk to us</a>
          </div>
        </div>
        <div class="panel" aria-label="Training highlights">
          <span>16+ hours</span>
          <strong>Featured leadership programme</strong>
          <p>Designed for managers and operators responsible for digital growth.</p>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      background: linear-gradient(135deg, #f5f7fb 0%, #ffffff 62%);
      padding: 84px 0;
    }

    .hero-grid {
      align-items: center;
      display: grid;
      gap: 48px;
      grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
    }

    .eyebrow {
      color: var(--accent);
      font-weight: 800;
      margin: 0 0 12px;
      text-transform: uppercase;
    }

    h1 {
      font-size: clamp(2.4rem, 6vw, 4.6rem);
      line-height: 0.98;
      margin: 0;
      max-width: 860px;
    }

    .lede {
      color: var(--muted);
      font-size: 1.15rem;
      line-height: 1.7;
      max-width: 620px;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 28px;
    }

    .panel {
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--surface);
      box-shadow: 0 24px 60px rgba(20, 22, 31, 0.08);
      display: grid;
      gap: 14px;
      padding: 28px;
    }

    .panel span {
      color: var(--brand);
      font-weight: 800;
    }

    .panel strong {
      font-size: 1.5rem;
    }

    .panel p {
      color: var(--muted);
      line-height: 1.6;
      margin: 0;
    }

    @media (max-width: 760px) {
      .hero-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class HomeComponent {}
