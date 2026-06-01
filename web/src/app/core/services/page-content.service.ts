import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';

interface PageContentDto { id: string; pageKey: string; contentJson: string; }

const PREVIEW_PARAM = 'preview';
const PREVIEW_PREFIX = 'preview:';

@Injectable({ providedIn: 'root' })
export class PageContentService {
  private readonly http = inject(HttpClient);

  /**
   * Returns admin-saved overrides for a page, or {} if none/failure.
   *
   * Preview mode: when the URL has `?preview=1` AND localStorage has a
   * `preview:<key>` blob, those values are returned instead of fetching
   * from the API. This lets the admin "Preview" button preview unsaved
   * edits in a new tab without writing anything to the database.
   */
  get(key: string): Observable<Record<string, string>> {
    const params = new URLSearchParams(window.location.search);
    if (params.get(PREVIEW_PARAM) === '1') {
      const raw = localStorage.getItem(PREVIEW_PREFIX + key);
      if (raw) {
        try { return of(JSON.parse(raw) as Record<string, string>); }
        catch { /* fall through */ }
      }
    }
    return this.http.get<PageContentDto>(`${environment.apiUrl}/pages/${key}`).pipe(
      map((dto) => {
        try { return JSON.parse(dto.contentJson) as Record<string, string>; }
        catch { return {} as Record<string, string>; }
      }),
      catchError(() => of({} as Record<string, string>)),
    );
  }

  /** True when the current tab is rendering a live admin preview. */
  static isPreviewActive(): boolean {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get(PREVIEW_PARAM) === '1';
  }

  /** Write unsaved admin edits to localStorage for the preview tab to read. */
  static stashPreview(key: string, values: Record<string, string>) {
    localStorage.setItem(PREVIEW_PREFIX + key, JSON.stringify(values));
  }

  /** Clear stashed preview values for one page. */
  static clearPreview(key: string) {
    localStorage.removeItem(PREVIEW_PREFIX + key);
  }
}
