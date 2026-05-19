import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FAQS } from './data';
import { CatalogService, CourseCard } from '../../core/services/catalog.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  private catalog = inject(CatalogService);

  faqs = FAQS;
  courses = signal<CourseCard[]>([]);
  loading = signal(true);

  heroVariant = signal<'split' | 'centered' | 'editorial'>('split');
  cardStyle = signal<'classic' | 'minimal' | 'editorial'>('classic');

  ngOnInit() {
    this.catalog.courses().subscribe({
      next: (list) => {
        const featured = list.filter((c) => c.isFeatured);
        const pick = (featured.length ? featured : list).slice(0, 6);
        this.courses.set(pick);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
