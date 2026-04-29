import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  list<T>(entity: string): Observable<T[]> {
    return this.http.get<T[]>(`/api/${entity}`);
  }
  get<T>(entity: string, id: number): Observable<T> {
    return this.http.get<T>(`/api/${entity}/${id}`);
  }
  create<T>(entity: string, body: Partial<T>): Observable<T> {
    return this.http.post<T>(`/api/${entity}`, body);
  }
  update<T>(entity: string, id: number, body: Partial<T>): Observable<T> {
    return this.http.put<T>(`/api/${entity}/${id}`, body);
  }
  delete(entity: string, id: number): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`/api/${entity}/${id}`);
  }

  // Site content singletons
  contentAll(): Observable<Record<string, any>> {
    return this.http.get<Record<string, any>>('/api/content');
  }
  contentGet(key: string): Observable<any> {
    return this.http.get(`/api/content/${key}`);
  }
  contentSet(key: string, body: any): Observable<any> {
    return this.http.put(`/api/content/${key}`, body);
  }

  submissions(): Observable<any[]> {
    return this.http.get<any[]>('/api/contact-submissions');
  }
  submissionDelete(id: number): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`/api/contact-submissions/${id}`);
  }

  async toPromise<T>(obs: Observable<T>): Promise<T> {
    return firstValueFrom(obs);
  }
}
