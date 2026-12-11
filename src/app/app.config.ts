import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { AuthService } from './auth/data-access/auth.service';
import { apiErrorInterceptor } from './shared/api/api-error.interceptor';
import { authSessionInterceptor } from './shared/api/auth-session.interceptor';
import { credentialsInterceptor } from './shared/api/credentials.interceptor';

// `@angular/platform-browser/animations` (used by Material's dialog/snackbar/ripple) still
// pulls in the `@angular/animations` engine at the module level even for the noop provider.
// We use `provideNoopAnimations()` rather than `provideAnimationsAsync()`: Material renders
// and functions fully, just without transitions, and we avoid wiring up the animations
// engine Angular deprecated in v22 in favor of native `animate.enter`/`animate.leave`.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideNoopAnimations(),
    provideRouter(routes),
    // Order matters: requests flow credentials -> authSession -> apiError -> backend, so
    // responses unwind in reverse — apiError maps the raw HttpErrorResponse to an ApiError
    // first (closest to the backend), authSession reacts to its .status (401/403), and
    // credentials passes everything through untouched.
    provideHttpClient(
      withInterceptors([credentialsInterceptor, authSessionInterceptor, apiErrorInterceptor]),
    ),
    // Resolves the current session (GET /auth/status) before the app renders, so router
    // guards and the toolbar's user menu never see a flash of "logged out" state.
    provideAppInitializer(() => inject(AuthService).bootstrap()),
  ],
};
