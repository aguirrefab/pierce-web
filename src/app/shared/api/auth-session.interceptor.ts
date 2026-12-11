import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../../auth/data-access/auth.service';
import { ToastService } from '../notifications/toast.service';
import { ApiError } from './api-error.model';

/**
 * Requests the app-initializer bootstrap probe, and the login call itself, make to
 * `/auth/status` and `/auth/login` — a 401 from either is an expected, caller-handled
 * outcome (not logged in yet / bad credentials), not a session that just expired.
 */
function isBootstrapOrLoginRequest(url: string): boolean {
  return url.includes('/auth/status') || url.includes('/auth/login');
}

/**
 * Reacts to session-level failures from any API call. Relies on `apiErrorInterceptor` having
 * already mapped the response to an {@link ApiError} — this interceptor must be registered
 * *before* `apiErrorInterceptor` in `withInterceptors([...])` so it sits closer to the app and
 * farther from the backend, and therefore sees the already-mapped error on the way back up
 * (`app.config.ts`).
 *
 * - `401 unauthorized` from any endpoint other than the bootstrap probe or login itself means
 *   the session is gone (expired/invalidated): clears {@link AuthService} and redirects to
 *   `/login?returnUrl=...`.
 * - `403` (`forbidden` / `csrf_header_required`) surfaces a toast.
 */
export const authSessionInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: unknown) => {
      const status = error instanceof ApiError ? error.status : null;
      if (status === 401 && !isBootstrapOrLoginRequest(req.url)) {
        auth.clearSession();
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      } else if (status === 403) {
        toast.fromApiError(error, 'No tenés permiso para realizar esta acción.');
      }
      return throwError(() => error);
    }),
  );
};
