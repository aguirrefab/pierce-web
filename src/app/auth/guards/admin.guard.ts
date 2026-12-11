import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../data-access/auth.service';

/** Restricts a route to the `admin` role and above (role hierarchy: editor < admin < superadmin). */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.isAdmin()) {
    return true;
  }
  const router = inject(Router);
  return router.createUrlTree(['/']);
};
