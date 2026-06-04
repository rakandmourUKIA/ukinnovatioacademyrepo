import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { CustomerAuthService } from './customer-auth.service';

/** Bounces anonymous visitors to /login (with a returnUrl so they come back after auth). */
export const customerAuthGuard: CanActivateFn = (_route, state): boolean | UrlTree => {
  const auth = inject(CustomerAuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  return router.parseUrl(`/login?returnUrl=${encodeURIComponent(state.url)}`);
};
