import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();

  const authed = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(authed).pipe(
    catchError((err: HttpErrorResponse) => {
      const isLogin = request.url.includes('/auth/login');
      if (err.status === 401 && !isLogin) {
        // Token missing/expired/invalid — clear session and bounce to login.
        auth.logout();
        router.navigate(['/admin/login'], {
          queryParams: { reason: 'expired' },
        });
      }
      return throwError(() => err);
    }),
  );
};
