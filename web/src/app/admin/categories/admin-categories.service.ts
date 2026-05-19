import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export type CategoryInput = Omit<AdminCategory, 'id'>;

@Injectable({ providedIn: 'root' })
export class AdminCategoriesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/categories`;

  list(): Observable<AdminCategory[]> {
    return this.http.get<AdminCategory[]>(this.base);
  }

  create(input: CategoryInput): Observable<AdminCategory> {
    return this.http.post<AdminCategory>(this.base, input);
  }

  update(id: string, input: CategoryInput): Observable<AdminCategory> {
    return this.http.put<AdminCategory>(`${this.base}/${id}`, input);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
