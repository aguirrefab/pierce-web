import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../data-access/auth.service';
import { ApiError } from '../../../shared/api/api-error.model';
import { AUTH_COPY } from '../../auth.copy';

interface LoginFormControls {
  username: FormControl<string>;
  password: FormControl<string>;
}

/**
 * Route-level container for `/login`: username+password form against `POST /auth/login`.
 * Redirects to `returnUrl` (set by `authGuard` when it bounces an unauthenticated visitor
 * here) on success, or `/` when there is none. `authGuard` takes over from there if the
 * session needs a forced password change.
 */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  templateUrl: './login.container.html',
  styleUrl: './login.container.scss',
})
export class LoginContainer {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly copy = AUTH_COPY;
  protected readonly hidePassword = signal(true);
  protected readonly pending = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = new FormGroup<LoginFormControls>({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  togglePasswordVisibility(): void {
    this.hidePassword.update((hidden) => !hidden);
  }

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

    const { username, password } = this.form.getRawValue();
    this.authService.login({ username, password }).subscribe({
      next: () => {
        this.pending.set(false);
        this.router.navigateByUrl(this.resolveReturnUrl());
      },
      error: (error: unknown) => {
        this.pending.set(false);
        this.errorMessage.set(this.resolveErrorMessage(error));
      },
    });
  }

  /** Only accepts an internal path, never an absolute/external URL (open-redirect guard). */
  private resolveReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl && returnUrl.startsWith('/') ? returnUrl : '/';
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        return this.copy.invalidCredentials;
      }
      if (error.status === 429) {
        return this.copy.tooManyAttempts;
      }
      return error.message || this.copy.genericLoginError;
    }
    return this.copy.genericLoginError;
  }
}
