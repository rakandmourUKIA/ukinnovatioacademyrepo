import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';

interface PageContentDto { id: string; pageKey: string; contentJson: string; }

@Injectable({ providedIn: 'root' })
export class PageContentService {
  private readonly http = inject(HttpClient);

  /** Returns admin-saved overrides for a page, or {} if none/failure. */
  get(key: string): Observable<Record<string, string>> {
    return this.http.get<PageContentDto>(`${environment.apiUrl}/pages/${key}`).pipe(
      map((dto) => {
        try { return JSON.parse(dto.contentJson) as Record<string, string>; }
        catch { return {} as Record<string, string>; }
      }),
      catchError(() => of({} as Record<string, string>)),
    );
  }
}
