import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiError } from '../api/api-error.model';
import { ToastVariant } from './toast.model';

const DEFAULT_DURATION_MS = 5000;

const PANEL_CLASS: Record<ToastVariant, string> = {
  success: 'app-toast--success',
  error: 'app-toast--error',
  info: 'app-toast--info',
};

/** App-wide toast notifications, backed by {@link MatSnackBar}. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly snackBar = inject(MatSnackBar);
  private nextId = 0;

  show(message: string, variant: ToastVariant = 'info', durationMs = DEFAULT_DURATION_MS): number {
    const id = ++this.nextId;
    this.snackBar.open(message, 'Cerrar', {
      duration: durationMs > 0 ? durationMs : undefined,
      panelClass: PANEL_CLASS[variant],
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
    });
    return id;
  }

  success(message: string, durationMs?: number): number {
    return this.show(message, 'success', durationMs);
  }

  error(message: string, durationMs?: number): number {
    return this.show(message, 'error', durationMs);
  }

  /** Shows a toast for an API error, preferring the backend's human-readable message. */
  fromApiError(error: unknown, fallback = 'Ocurrió un error inesperado.'): number {
    const message = error instanceof ApiError ? error.message : fallback;
    return this.error(message);
  }

  /**
   * Dismisses the currently visible toast, if any. `id` is kept for API compatibility with
   * callers that still track the id returned by {@link show}; `MatSnackBar` only ever shows
   * one toast at a time, so there is nothing left to disambiguate.
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  dismiss(id: number): void {
    this.snackBar.dismiss();
  }
}
