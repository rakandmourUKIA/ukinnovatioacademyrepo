import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TickerItem {
  id: string;
  text: string;
  sortOrder: number;
}

export type TickerInput = Omit<TickerItem, 'id'>;

@Injectable({ providedIn: 'root' })
export class AdminTickerService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/ticker`;

  list(): Observable<TickerItem[]> {
    return this.http.get<TickerItem[]>(this.base);
  }
  create(input: TickerInput): Observable<TickerItem> {
    return this.http.post<TickerItem>(this.base, input);
  }
  update(id: string, input: TickerInput): Observable<TickerItem> {
    return this.http.put<TickerItem>(`${this.base}/${id}`, input);
  }
  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
