import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ContentPageSummary {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published' | string;
  template: string | null;
  createdAtUtc: string;
  updatedAtUtc: string | null;
}

export interface ContentPageDto {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published' | string;
  template: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  blocksJson: string;
  createdAtUtc: string;
  updatedAtUtc: string | null;
}

export type ContentPageInput = Omit<ContentPageDto, 'id' | 'createdAtUtc' | 'updatedAtUtc'>;

@Injectable({ providedIn: 'root' })
export class ContentPagesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/content-pages`;

  /** Admin: list of all pages (draft + published). */
  list(): Observable<ContentPageSummary[]> {
    return this.http.get<ContentPageSummary[]>(this.base);
  }

  /** Admin: full fetch by id. */
  get(id: string): Observable<ContentPageDto> {
    return this.http.get<ContentPageDto>(`${this.base}/${id}`);
  }

  /** Public: only returns published pages. */
  bySlug(slug: string): Observable<ContentPageDto> {
    return this.http.get<ContentPageDto>(`${this.base}/by-slug/${slug}`);
  }

  create(input: ContentPageInput): Observable<ContentPageDto> {
    return this.http.post<ContentPageDto>(this.base, input);
  }

  update(id: string, input: ContentPageInput): Observable<ContentPageDto> {
    return this.http.put<ContentPageDto>(`${this.base}/${id}`, input);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
