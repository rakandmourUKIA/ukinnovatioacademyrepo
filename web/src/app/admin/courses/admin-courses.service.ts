import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminCourse {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  summary: string;
  category: string;
  price: number;
  durationHours: number;
  isFeatured: boolean;
  showPrice: boolean;
  imageUrl: string | null;
}

export type CourseInput = Omit<AdminCourse, 'id'>;

@Injectable({ providedIn: 'root' })
export class AdminCoursesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/courses`;

  list(): Observable<AdminCourse[]> {
    return this.http.get<AdminCourse[]>(this.base);
  }

  create(input: CourseInput): Observable<AdminCourse> {
    return this.http.post<AdminCourse>(this.base, input);
  }

  update(id: string, input: CourseInput): Observable<AdminCourse> {
    return this.http.put<AdminCourse>(`${this.base}/${id}`, input);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
