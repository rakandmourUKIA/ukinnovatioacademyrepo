import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface EnrollmentDto {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  status: 'pending' | 'approved' | 'rejected' | string;
  message: string | null;
  couponCode: string | null;
  adminNote: string | null;
  decidedAtUtc: string | null;
  createdAtUtc: string;
}

@Injectable({ providedIn: 'root' })
export class EnrollmentsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/enrollments`;
  private readonly adminBase = `${environment.apiUrl}/admin/enrollments`;

  /** Customer-facing — POST a new enrolment request (or re-request after a previous decision). */
  request(courseSlug: string, message?: string): Observable<EnrollmentDto> {
    return this.http.post<EnrollmentDto>(this.base, { courseSlug, message: message ?? null });
  }

  /** Customer-facing — list the current customer's enrolments. */
  mine(): Observable<EnrollmentDto[]> {
    return this.http.get<EnrollmentDto[]>(`${this.base}/me`);
  }

  /** Admin-facing — list every enrolment across all customers. */
  adminList(): Observable<EnrollmentDto[]> {
    return this.http.get<EnrollmentDto[]>(this.adminBase);
  }

  /** Admin-facing — approve or reject an enrolment and optionally attach a coupon code + note. */
  adminDecide(id: string, status: 'approved' | 'rejected' | 'pending', couponCode?: string, adminNote?: string): Observable<EnrollmentDto> {
    return this.http.patch<EnrollmentDto>(`${this.adminBase}/${id}`, {
      status,
      couponCode: couponCode ?? null,
      adminNote: adminNote ?? null,
    });
  }

  adminDelete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.adminBase}/${id}`);
  }
}
