import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../../../auth/data-access/auth.service';
import { formatLastLogin, roleLabel } from '../../../../auth/data-access/user-presentation';
import { Role, User } from '../../../../auth/data-access/user.model';
import { ApiError } from '../../../../shared/api/api-error.model';
import { ToastService } from '../../../../shared/notifications/toast.service';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/ui/confirm-dialog/confirm-dialog';
import { UiBadge } from '../../../../shared/ui/badge/badge';
import { UiEmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { AdminUsersService } from '../../data-access/admin-users.service';
import { ResetPasswordDialog } from '../../components/reset-password-dialog/reset-password-dialog';
import { UserFormDialog } from '../../components/user-form-dialog/user-form-dialog';
import { UserFormSubmission } from '../../components/user-form/user-form';
import { USERS_COPY } from '../../users.copy';

const DISPLAYED_COLUMNS = [
  'username',
  'full_name',
  'email',
  'role',
  'is_active',
  'last_login_at',
  'actions',
] as const;

const ALL_ROLES: readonly Role[] = ['editor', 'admin', 'superadmin'];
const NON_SUPERADMIN_ROLES: readonly Role[] = ['editor', 'admin'];

/**
 * Route-level container for `/admin/users` (admin role and above): lists users and hosts
 * the create/edit, reset-password, and activate/deactivate actions. An `admin` cannot grant
 * the `superadmin` role, and cannot manage a `superadmin` user's account at all (only a
 * `superadmin` can) — mirrors the monolith's `admin.js` role-escalation guard.
 */
@Component({
  selector: 'app-users-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatTooltipModule,
    UiBadge,
    UiEmptyState,
  ],
  templateUrl: './users-list.container.html',
  styleUrl: './users-list.container.scss',
})
export class UsersListContainer {
  private readonly usersService = inject(AdminUsersService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  protected readonly copy = USERS_COPY;
  protected readonly displayedColumns = DISPLAYED_COLUMNS;
  protected readonly roleLabel = roleLabel;
  protected readonly formatLastLogin = formatLastLogin;
  protected readonly currentUser = this.authService.currentUser;

  protected readonly availableRoles = computed<readonly Role[]>(() =>
    this.authService.isSuperadmin() ? ALL_ROLES : NON_SUPERADMIN_ROLES,
  );

  protected readonly usersResource = resource({
    loader: () => firstValueFrom(this.usersService.list()),
  });

  /** Only a superadmin can manage another superadmin's account; nobody manages their own row. */
  protected canManage(user: User): boolean {
    if (user.id === this.currentUser()?.id) {
      return false;
    }
    return user.role !== 'superadmin' || this.authService.isSuperadmin();
  }

  openCreateDialog(): void {
    this.openFormDialog(null);
  }

  openEditDialog(user: User): void {
    this.openFormDialog(user);
  }

  private openFormDialog(user: User | null): void {
    const dialogRef = this.dialog.open(UserFormDialog, {
      width: '28rem',
      data: {
        user,
        availableRoles: this.availableRoles(),
        submitLabel: user ? this.copy.save : this.copy.create,
        titleText: user ? this.copy.editUserTitle : this.copy.createUserTitle,
      },
    });

    dialogRef.afterClosed().subscribe((submission?: UserFormSubmission) => {
      if (!submission) {
        return;
      }
      this.onSave(user, submission);
    });
  }

  private onSave(existing: User | null, submission: UserFormSubmission): void {
    const request =
      submission.mode === 'create'
        ? this.usersService.create(submission.payload)
        : this.usersService.update(existing!.id, submission.payload);

    request.subscribe({
      next: () => {
        this.toast.success(existing ? this.copy.userUpdated : this.copy.userCreated);
        this.usersResource.reload();
      },
      error: (error: unknown) => {
        if (error instanceof ApiError && error.code === 'username_taken') {
          this.toast.error(this.copy.usernameTaken);
        } else {
          this.toast.fromApiError(error);
        }
      },
    });
  }

  openResetPasswordDialog(user: User): void {
    const dialogRef = this.dialog.open(ResetPasswordDialog, {
      width: '24rem',
      data: { user },
    });

    dialogRef.afterClosed().subscribe((newPassword?: string) => {
      if (!newPassword) {
        return;
      }
      this.usersService.resetPassword(user.id, { new_password: newPassword }).subscribe({
        next: () => this.toast.success(this.copy.resetPasswordSuccess),
        error: (error: unknown) => this.toast.fromApiError(error),
      });
    });
  }

  toggleActive(user: User): void {
    const activating = !user.is_active;
    const data: ConfirmDialogData = activating
      ? {
          title: this.copy.activateConfirmTitle,
          message: this.copy.activateConfirmMessage,
          confirmLabel: this.copy.activateAction,
        }
      : {
          title: this.copy.deactivateConfirmTitle,
          message: this.copy.deactivateConfirmMessage,
          confirmLabel: this.copy.deactivateAction,
          danger: true,
        };

    this.dialog
      .open(ConfirmDialog, { width: '24rem', data })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.usersService.update(user.id, { is_active: activating }).subscribe({
          next: () => {
            this.toast.success(activating ? this.copy.activateSuccess : this.copy.deactivateSuccess);
            this.usersResource.reload();
          },
          error: (error: unknown) => this.toast.fromApiError(error),
        });
      });
  }
}
