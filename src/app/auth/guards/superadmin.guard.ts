import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../data-access/auth.service';

/** Restricts a route to the `superadmin` role only (e.g. the audit log). */
export const superadminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.isSuperadmin()) {
    return true;
  }
  const router = inject(Router);
  return router.createUrlTree(['/']);
};
