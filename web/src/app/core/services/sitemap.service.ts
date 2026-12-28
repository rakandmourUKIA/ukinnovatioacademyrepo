import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface SitemapEntry {
  title: string;
  path: string;
  lastModifiedUtc: string | null;
  category: string | null;
}

export interface Sitemap {
  pages: SitemapEntry[];
  courses: SitemapEntry[];
}

@Injectable({ providedIn: 'root' })
export class SitemapService {
  private http = inject(HttpClient);

  get() { return this.http.get<Sitemap>(`${environment.apiUrl}/sitemap`); }
}
