import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError, isApiErrorEnvelope } from './api-error.model';

/**
 * Maps every failed HTTP response to a typed {@link ApiError}, reading the
 * `{error:{code,message,details}}` envelope when present, and falling back to a generic
 * message for network/transport failures.
 */
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((response: unknown) => {
      if (response instanceof HttpErrorResponse) {
        if (isApiErrorEnvelope(response.error)) {
          const { code, message, details } = response.error.error;
          return throwError(() => new ApiError(code, message, response.status, details));
        }
        return throwError(
          () =>
            new ApiError(
              'unknown_error',
              response.message || 'Unexpected network error.',
              response.status,
            ),
        );
      }
      return throwError(() => response);
    }),
  );
