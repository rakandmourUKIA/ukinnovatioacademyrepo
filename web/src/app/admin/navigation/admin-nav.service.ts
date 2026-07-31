import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type NavLocation = 'header' | 'footer';

export interface AdminNavItem {
  id: string;
  label: string;
  path: string;
  location: NavLocation;
  group: string | null;
  sortOrder: number;
  isVisible: boolean;
  opensInNewTab: boolean;
}

export type NavItemInput = Omit<AdminNavItem, 'id' | 'sortOrder'> & { sortOrder?: number | null };

@Injectable({ providedIn: 'root' })
export class AdminNavService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/nav-items`;

  /** Admin listing — includes hidden items. */
  list(): Observable<AdminNavItem[]> {
    return this.http.get<AdminNavItem[]>(`${this.base}/all`);
  }

  create(input: NavItemInput): Observable<AdminNavItem> {
    return this.http.post<AdminNavItem>(this.base, input);
  }

  update(id: string, input: NavItemInput): Observable<AdminNavItem> {
    return this.http.put<AdminNavItem>(`${this.base}/${id}`, input);
  }

  /** Ids in their new display order — the server rewrites sort order to 1..n. */
  reorder(orderedIds: string[]): Observable<void> {
    return this.http.put<void>(`${this.base}/reorder`, { orderedIds });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
