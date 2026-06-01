import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminCourseEnquiry {
  id: string;
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAtUtc: string;
}

@Injectable({ providedIn: 'root' })
export class AdminCourseEnquiriesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/course-enquiries`;

  list(): Observable<AdminCourseEnquiry[]> {
    return this.http.get<AdminCourseEnquiry[]>(this.base);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
