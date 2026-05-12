import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { COURSES, CATEGORIES, MODULES, POSTS, FAQS, QUOTES, TRUST_ORGS, COHORTS } from './data';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  courses = COURSES;
  categories = CATEGORIES;
  modules = MODULES;
  posts = POSTS;
  faqs = FAQS;
  quotes = QUOTES;
  trustOrgs = TRUST_ORGS;
  cohorts = COHORTS;

  heroVariant = signal<'split' | 'centered' | 'editorial'>('split');
  cardStyle = signal<'classic' | 'minimal' | 'editorial'>('classic');

  pad(n: number) { return String(n).padStart(2, '0'); }
}
