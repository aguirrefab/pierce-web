import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/**
 * Base URL for every `pierce-core` HTTP call, e.g. `http://localhost:8000/api/v1`.
 * Defaults to the environment value; override in tests or for a custom deployment.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  factory: () => environment.apiBaseUrl,
});
