import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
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
        const content: unknown = JSON.parse(dto.contentJson);
        if (!content || typeof content !== 'object' || Array.isArray(content)) throw new Error('Saved page content is not a valid object.');
        const sectionsJson = (content as Record<string, unknown>)['_sections'];
        if (sectionsJson) {
          if (typeof sectionsJson !== 'string') throw new Error('Saved sections are invalid.');
          const sections: unknown = JSON.parse(sectionsJson);
          if (!Array.isArray(sections) || sections.some((section) => !section || typeof section !== 'object' || Array.isArray(section))) throw new Error('Saved sections are invalid.');
        }
        return content as Record<string, string>;
      }),
      catchError((error) => error.status === 404 ? of({} as Record<string, string>) : throwError(() => error)),
    );
  }

  save(key: string, values: Record<string, string>): Observable<PageContentDto> {
    return this.http.put<PageContentDto>(`${this.base}/${key}`, {
      contentJson: JSON.stringify(values),
    });
  }
}
