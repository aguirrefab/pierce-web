import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { User } from '../../../../auth/data-access/user.model';
import { USERS_COPY } from '../../users.copy';

export interface ResetPasswordDialogData {
  user: User;
}

interface ResetPasswordFormControls {
  new_password: FormControl<string>;
}

/**
 * MatDialog form for `POST /admin/users/{id}/password` (admin reset, separate from the
 * create/edit form — mirrors the monolith's `admin.js` `claveDialogo`). Resolves with the
 * new password string on confirm, `undefined` on cancel; the container does the HTTP call
 * so it can toast/reload afterwards.
 */
@Component({
  selector: 'app-reset-password-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  templateUrl: './reset-password-dialog.html',
  styleUrl: './reset-password-dialog.scss',
})
export class ResetPasswordDialog {
  protected readonly dialogRef = inject(MatDialogRef<ResetPasswordDialog, string>);
  protected readonly data = inject<ResetPasswordDialogData>(MAT_DIALOG_DATA);

  protected readonly copy = USERS_COPY;

  protected readonly form = new FormGroup<ResetPasswordFormControls>({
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
    this.dialogRef.close(this.form.getRawValue().new_password);
  }
}
