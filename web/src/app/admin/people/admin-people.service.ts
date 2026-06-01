import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminPerson {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  sortOrder: number;
}

export type PersonInput = Omit<AdminPerson, 'id'>;

@Injectable({ providedIn: 'root' })
export class AdminPeopleService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/people`;

  list(): Observable<AdminPerson[]> {
    return this.http.get<AdminPerson[]>(this.base);
  }

  create(input: PersonInput): Observable<AdminPerson> {
    return this.http.post<AdminPerson>(this.base, input);
  }

  update(id: string, input: PersonInput): Observable<AdminPerson> {
    return this.http.put<AdminPerson>(`${this.base}/${id}`, input);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
