/** Error codes used by the `pierce-core` API. */
export type ApiErrorCode =
  | 'validation_error'
  | 'not_found'
  | 'conflict'
  | 'unauthorized'
  | 'forbidden'
  | 'csrf_header_required'
  | 'too_many_attempts'
  | 'username_taken'
  | 'internal_error'
  | 'unknown_error';

/** Shape of the `error` object inside the API's error envelope. */
export interface ApiErrorBody {
  code: ApiErrorCode | string;
  message: string;
  details?: Record<string, unknown>;
}

/** Envelope returned by the API for every non-2xx response: `{error:{code,message,details}}`. */
export interface ApiErrorEnvelope {
  error: ApiErrorBody;
}

/** Typed error thrown by the HTTP error interceptor for any failed API call. */
export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode | string,
    message: string,
    public readonly status: number,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Type guard for the backend's error envelope shape. */
export function isApiErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as { error: unknown }).error === 'object' &&
    (value as { error: { code?: unknown } }).error !== null &&
    typeof (value as { error: { code?: unknown } }).error.code === 'string'
  );
}
