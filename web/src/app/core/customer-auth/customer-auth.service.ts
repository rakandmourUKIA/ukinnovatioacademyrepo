import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CustomerDto {
  id: string;
  name: string;
  email: string;
  dateOfBirth: string;     // ISO yyyy-MM-dd
  mobile: string;
  createdAtUtc: string;
}

export interface CustomerAuthResponse {
  token: string;
  customer: CustomerDto;
}

export interface RegisterRequest {
  name: string;
  email: string;
  dateOfBirth: string;
  mobile: string;
  password: string;
  confirmPassword: string;
}

export interface VerifyIdentityResponse { resetToken: string; }

const TOKEN_KEY = 'rakan.customer.token';
const CUSTOMER_KEY = 'rakan.customer.profile';

@Injectable({ providedIn: 'root' })
export class CustomerAuthService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/customer-auth`;

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly customer = signal<CustomerDto | null>(this.loadCustomer());
  readonly isAuthenticated = computed(() => !!this.token());

  register(req: RegisterRequest): Observable<CustomerAuthResponse> {
    return this.http.post<CustomerAuthResponse>(`${this.base}/register`, req).pipe(tap((r) => this.applySession(r)));
  }

  login(email: string, password: string): Observable<CustomerAuthResponse> {
    return this.http.post<CustomerAuthResponse>(`${this.base}/login`, { email, password }).pipe(tap((r) => this.applySession(r)));
  }

  verifyIdentity(name: string, email: string, dateOfBirth: string): Observable<VerifyIdentityResponse> {
    return this.http.post<VerifyIdentityResponse>(`${this.base}/verify-identity`, { name, email, dateOfBirth });
  }

  resetPassword(resetToken: string, newPassword: string, confirmPassword: string): Observable<void> {
    return this.http.post<void>(`${this.base}/reset-password`, { resetToken, newPassword, confirmPassword });
  }

  refreshMe(): Observable<CustomerDto> {
    return this.http.get<CustomerDto>(`${this.base}/me`).pipe(tap((c) => { localStorage.setItem(CUSTOMER_KEY, JSON.stringify(c)); this.customer.set(c); }));
  }

  getToken(): string | null { return this.token(); }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_KEY);
    this.token.set(null);
    this.customer.set(null);
  }

  private applySession(r: CustomerAuthResponse): void {
    localStorage.setItem(TOKEN_KEY, r.token);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(r.customer));
    this.token.set(r.token);
    this.customer.set(r.customer);
  }

  private loadCustomer(): CustomerDto | null {
    const raw = localStorage.getItem(CUSTOMER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as CustomerDto; } catch { return null; }
  }
}
