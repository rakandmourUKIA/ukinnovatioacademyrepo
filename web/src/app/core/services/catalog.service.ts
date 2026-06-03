import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiCourse {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  summary: string;
  category: string;
  price: number;
  durationHours: number;
  isFeatured: boolean;
  showPrice?: boolean;
  imageUrl?: string | null;
}

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export type Tone = 'blue' | 'navy' | 'amber' | 'teal' | 'ink' | 'cream';

export interface CourseCard extends ApiCourse {
  priceLabel: string;
  durationLabel: string;
  tone: Tone;
  glyph: string;
  tag: string;
  imageUrl: string | null;
  cardText: string;  // tagline if present, else trimmed summary
}

const TONES: Tone[] = ['navy', 'blue', 'amber', 'teal', 'ink', 'cream'];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

function toneFor(category: string): Tone {
  return TONES[hash(category) % TONES.length];
}

function glyphFor(course: ApiCourse): string {
  const words = course.category.replace(/&/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return course.title.slice(0, 2).toUpperCase();
}

function priceLabel(price: number): string {
  return '£' + Math.round(price).toLocaleString('en-GB');
}

function durationLabel(hours: number): string {
  if (hours > 0 && hours % 8 === 0) {
    const days = hours / 8;
    return `${days} day${days > 1 ? 's' : ''}`;
  }
  return `${hours} hrs`;
}

/** Decode &nbsp; / &amp; / &lt; etc. that come back from Quill or Word-pasted HTML. */
function decodeHtmlEntities(s: string): string {
  if (!s) return '';
  if (typeof document === 'undefined') return s;
  const el = document.createElement('textarea');
  el.innerHTML = s;
  return el.value;
}

/** Strip HTML, decode entities, collapse whitespace, cut to ~30 words for a card preview. */
function summaryToTagline(html: string): string {
  if (!html) return '';
  const stripped = html.replace(/<[^>]+>/g, ' ');
  const decoded = decodeHtmlEntities(stripped);
  //   is a non-breaking space — admin paste from Word frequently injects these
  const text = decoded.replace(/[ \s]+/g, ' ').trim();
  const words = text.split(' ').filter(Boolean);
  if (words.length <= 30) return words.join(' ');
  return words.slice(0, 30).join(' ') + '…';
}

export function toCard(c: ApiCourse): CourseCard {
  const showPrice = c.showPrice !== false;
  // Decode entities + collapse nbsp in case the admin pasted into Tagline directly
  const tagline = decodeHtmlEntities((c.tagline || '').trim()).replace(/[ \s]+/g, ' ').trim();
  return {
    ...c,
    imageUrl: c.imageUrl ?? null,
    cardText: tagline || summaryToTagline(c.summary),
    priceLabel: showPrice && c.price > 0 ? '£' + Math.round(c.price).toLocaleString('en-GB') : 'Enquire',
    durationLabel: durationLabel(c.durationHours),
    tone: toneFor(c.category),
    glyph: glyphFor(c),
    tag: c.isFeatured ? 'FEATURED' : '',
  };
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  courses(): Observable<CourseCard[]> {
    return this.http
      .get<ApiCourse[]>(`${environment.apiUrl}/courses`)
      .pipe(map((list) => list.map(toCard)));
  }

  courseBySlug(slug: string): Observable<ApiCourse> {
    return this.http.get<ApiCourse>(`${environment.apiUrl}/courses/by-slug/${slug}`);
  }

  submitCourseEnquiry(slug: string, body: { name: string; email: string; phone: string; message: string }): Observable<unknown> {
    return this.http.post(`${environment.apiUrl}/courses/${slug}/enquiries`, body);
  }

  categories(): Observable<ApiCategory[]> {
    return this.http.get<ApiCategory[]>(`${environment.apiUrl}/categories`);
  }

  ticker(): Observable<{ id: string; text: string; sortOrder: number }[]> {
    return this.http.get<{ id: string; text: string; sortOrder: number }[]>(
      `${environment.apiUrl}/ticker`,
    );
  }

  people(): Observable<PublicPerson[]> {
    return this.http.get<PublicPerson[]>(`${environment.apiUrl}/people`);
  }
}

export interface PublicPerson {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  sortOrder: number;
}
