import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PageContentDto {
  id: string;
  pageKey: string;
  contentJson: string;
}

@Injectable({ providedIn: 'root' })
export class AdminPagesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/pages`;

  /** Returns an empty object if the page hasn't been saved yet (404). */
  get(key: string): Observable<Record<string, string>> {
    return this.http.get<PageContentDto>(`${this.base}/${key}`).pipe(
      map((dto) => {
        try { return JSON.parse(dto.contentJson) as Record<string, string>; }
        catch { return {} as Record<string, string>; }
      }),
      catchError(() => of({} as Record<string, string>)),
    );
  }

  save(key: string, values: Record<string, string>): Observable<PageContentDto> {
    return this.http.put<PageContentDto>(`${this.base}/${key}`, {
      contentJson: JSON.stringify(values),
    });
  }
}
