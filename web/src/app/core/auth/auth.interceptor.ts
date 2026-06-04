import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { CustomerAuthService } from '../customer-auth/customer-auth.service';

/**
 * Decide whether a request belongs to the public-site Customer surface or
 * the admin surface, based on URL shape, and attach the right token. On 401
 * we bounce to the matching login page so the user lands in the right flow.
 */
function isCustomerRequest(url: string): boolean {
  // Customer auth endpoints that need their own token (register/login/verify/reset don't, but Me does).
  if (url.includes('/api/customer-auth/me')) return true;
  // Enrollment endpoints — customer-facing routes are /api/enrollments and
  // /api/enrollments/me. Admin endpoints sit under /api/admin/enrollments so
  // they are excluded by the second check.
  if (url.includes('/api/enrollments') && !url.includes('/api/admin/')) return true;
  return false;
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const adminAuth = inject(AuthService);
  const customerAuth = inject(CustomerAuthService);
  const router = inject(Router);

  const customerRequest = isCustomerRequest(request.url);
  const token = customerRequest ? customerAuth.getToken() : adminAuth.getToken();

  const authed = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(authed).pipe(
    catchError((err: HttpErrorResponse) => {
      // Login endpoints legitimately return 401 on bad creds — don't redirect on those.
      const isLogin = request.url.includes('/auth/login') || request.url.includes('/customer-auth/login');
      if (err.status === 401 && !isLogin) {
        if (customerRequest) {
          customerAuth.logout();
          router.navigate(['/login'], { queryParams: { reason: 'expired' } });
        } else {
          adminAuth.logout();
          router.navigate(['/admin/login'], { queryParams: { reason: 'expired' } });
        }
      }
      return throwError(() => err);
    }),
  );
};
