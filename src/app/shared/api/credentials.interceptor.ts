import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Sends the session cookie on every request (`withCredentials: true`) and adds the
 * `X-Requested-With: XMLHttpRequest` header the API requires, as CSRF defense-in-depth, on
 * every state-changing call. Harmless on `GET` requests, which do not need the header but
 * are not rejected for carrying it.
 */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) =>
  next(
    req.clone({
      withCredentials: true,
      setHeaders: { 'X-Requested-With': 'XMLHttpRequest' },
    }),
  );
