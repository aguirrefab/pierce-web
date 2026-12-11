import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ApiError } from '../../../shared/api/api-error.model';
import { ToastService } from '../../../shared/notifications/toast.service';
import { AUTH_COPY } from '../../auth.copy';
import { AuthService } from '../../data-access/auth.service';

interface ChangePasswordFormControls {
  current_password: FormControl<string>;
  new_password: FormControl<string>;
}

/**
 * Route-level container for `/change-password`. Doubles as the monolith's forced
 * password-change flow (`sesion.js` `pedirCambioDeContrasena({ obligatorio: true })`): when
 * `AuthService.mustChangePassword()` is set, `authGuard` keeps the user pinned here (no
 * cancel button) until the change succeeds; otherwise it's a normal self-service page
 * reachable from the toolbar user menu, with a "cancel and go back" option.
 */
@Component({
  selector: 'app-change-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  templateUrl: './change-password.container.html',
  styleUrl: './change-password.container.scss',
})
export class ChangePasswordContainer {
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly copy = AUTH_COPY;
  protected readonly forced = this.authService.mustChangePassword;
  protected readonly pending = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = new FormGroup<ChangePasswordFormControls>({
    current_password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    new_password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10)],
    }),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.pending()) {
      return;
    }
    this.pending.set(true);
    this.errorMessage.set(null);

    this.authService.changePassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.pending.set(false);
        this.toast.success(this.copy.changePasswordSuccess);
        void this.router.navigateByUrl('/');
      },
      error: (error: unknown) => {
        this.pending.set(false);
        this.errorMessage.set(this.resolveErrorMessage(error));
      },
    });
  }

  cancel(): void {
    void this.router.navigateByUrl('/');
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        return this.copy.wrongCurrentPassword;
      }
      return error.message;
    }
    return 'Ocurrió un error inesperado.';
  }
}
