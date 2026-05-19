import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  company: string | null;
  message: string;
  createdAtUtc: string;
}

@Injectable({ providedIn: 'root' })
export class AdminSubmissionsService {
  private readonly http = inject(HttpClient);

  list(): Observable<ContactSubmission[]> {
    return this.http.get<ContactSubmission[]>(`${environment.apiUrl}/contact/submissions`);
  }
}
