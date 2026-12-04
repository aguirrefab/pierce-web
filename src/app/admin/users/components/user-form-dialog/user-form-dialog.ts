import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Role, User } from '../../../../auth/data-access/user.model';
import { UserForm, UserFormSubmission } from '../user-form/user-form';

export interface UserFormDialogData {
  user: User | null;
  availableRoles: readonly Role[];
  submitLabel: string;
  titleText: string;
}

/** MatDialog content hosting the user create/edit form. */
@Component({
  selector: 'app-user-form-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, UserForm],
  templateUrl: './user-form-dialog.html',
})
export class UserFormDialog {
  protected readonly dialogRef = inject(MatDialogRef<UserFormDialog, UserFormSubmission>);
  protected readonly data = inject<UserFormDialogData>(MAT_DIALOG_DATA);
}
