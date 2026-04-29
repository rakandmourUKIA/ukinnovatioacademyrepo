import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

const TOKEN_KEY = 'uia_admin_token';
const EMAIL_KEY = 'uia_admin_email';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly email = signal<string | null>(localStorage.getItem(EMAIL_KEY));
  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  constructor(private http: HttpClient) {}

  isAuthenticated(): boolean {
    return !!this.token();
  }

  async login(email: string, password: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<{ token: string; email: string }>('/api/admin/login', { email, password }),
    );
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(EMAIL_KEY, res.email);
    this.token.set(res.token);
    this.email.set(res.email);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    this.token.set(null);
    this.email.set(null);
  }
}
