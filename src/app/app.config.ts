import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { apiErrorInterceptor } from './shared/api/api-error.interceptor';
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
    // Order matters: requests flow credentials -> apiError -> backend. The auth feature
    // (pierce-foundation W2) adds `authSessionInterceptor` between these two, plus the
    // `provideAppInitializer` session bootstrap.
    provideHttpClient(withInterceptors([credentialsInterceptor, apiErrorInterceptor])),
  ],
};
