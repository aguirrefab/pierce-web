import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../data-access/auth.service';

/**
 * Blocks every app route behind a session user: the bootstrap `GET /auth/status` call runs
 * at app start (`provideAppInitializer` in `app.config.ts`) before the router evaluates any
 * guard, so `currentUser` is already settled by the time this runs.
 *
 * Mirrors the monolith's forced password-change flow (`acceso.html`/`sesion.js`
 * `debeCambiar`): an authenticated user whose `must_change_password` flag is set is bounced
 * to `/change-password` and kept there until it clears, regardless of which route they tried.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  if (auth.mustChangePassword() && !state.url.startsWith('/change-password')) {
    return router.createUrlTree(['/change-password']);
  }
  return true;
};
