import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../data-access/auth.service';

/** Keeps an already-authenticated user off `/login` (sends them to the app, or to the forced
 *  password-change page if that's still pending). */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.isAuthenticated()) {
    return true;
  }
  const router = inject(Router);
  return router.createUrlTree([auth.mustChangePassword() ? '/change-password' : '/']);
};
