import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LoginResponse {
  token: string;
  email: string;
  role: string;
}

const TOKEN_KEY = 'rakan.token';
const EMAIL_KEY = 'rakan.email';
const ROLE_KEY = 'rakan.role';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly email = signal<string | null>(localStorage.getItem(EMAIL_KEY));
  readonly role = signal<string | null>(localStorage.getItem(ROLE_KEY));
  readonly isAuthenticated = computed(() => !!this.token());

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(response => {
        localStorage.setItem(TOKEN_KEY, response.token);
        localStorage.setItem(EMAIL_KEY, response.email);
        localStorage.setItem(ROLE_KEY, response.role);
        this.token.set(response.token);
        this.email.set(response.email);
        this.role.set(response.role);
      })
    );
  }

  getToken(): string | null {
    return this.token();
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    localStorage.removeItem(ROLE_KEY);
    this.token.set(null);
    this.email.set(null);
    this.role.set(null);
  }
}
