import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CoursesService } from '../../core/services/courses.service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe],
  template: `
    <section class="container page">
      <div class="heading">
        <p>Courses</p>
        <h1>Training programmes</h1>
      </div>

      @if (courses$ | async; as courses) {
        <div class="course-grid">
          @for (course of courses; track course.id) {
            <article class="course-card">
              <div class="meta">
                <span>{{ course.category }}</span>
                @if (course.isFeatured) {
                  <span class="featured">Featured</span>
                }
              </div>
              <h2>{{ course.title }}</h2>
              <p>{{ course.summary }}</p>
              <div class="details">
                <strong>{{ course.price | currency:'GBP':'symbol':'1.0-0' }}</strong>
                <span>{{ course.durationHours }} hours</span>
              </div>
            </article>
          }
        </div>
      } @else {
        <p>Loading courses...</p>
      }
    </section>
  `,
  styles: [`
    .page {
      padding: 56px 0 80px;
    }

    .heading p {
      color: var(--accent);
      font-weight: 800;
      margin: 0 0 8px;
      text-transform: uppercase;
    }

    h1 {
      font-size: 2.4rem;
      margin: 0 0 28px;
    }

    .course-grid {
      display: grid;
      gap: 18px;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    }

    .course-card {
      border: 1px solid var(--line);
      border-radius: 8px;
      display: grid;
      gap: 12px;
      padding: 22px;
    }

    .meta,
    .details {
      align-items: center;
      display: flex;
      justify-content: space-between;
      gap: 10px;
    }

    .meta span {
      color: var(--brand);
      font-size: 0.88rem;
      font-weight: 800;
    }

    .featured {
      color: var(--accent) !important;
    }

    h2 {
      margin: 0;
    }

    p {
      color: var(--muted);
      line-height: 1.6;
      margin: 0;
    }
  `]
})
export class CoursesComponent {
  private readonly coursesService = inject(CoursesService);
  readonly courses$ = this.coursesService.getCourses();
}
