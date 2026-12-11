import { ChangeDetectionStrategy, Component, computed, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Role, User } from '../../../../auth/data-access/user.model';
import { USERS_COPY } from '../../users.copy';

export type UserFormSubmission =
  | { mode: 'create'; payload: CreateFormPayload }
  | { mode: 'update'; payload: UpdateFormPayload };

interface CreateFormPayload {
  username: string;
  full_name: string;
  email: string | null;
  role: Role;
  password: string;
  global_scope: boolean;
  journal_scopes: string[];
}

interface UpdateFormPayload {
  full_name: string;
  email: string | null;
  role: Role;
  is_active: boolean;
  global_scope: boolean;
  journal_scopes: string[];
}

interface UserFormControls {
  username: FormControl<string>;
  full_name: FormControl<string>;
  email: FormControl<string>;
  role: FormControl<Role>;
  is_active: FormControl<boolean>;
  password: FormControl<string>;
  global_scope: FormControl<boolean>;
  journal_scopes: FormControl<string>;
}

const ALL_ROLES: Role[] = ['editor', 'admin', 'superadmin'];

/**
 * Presentational create/edit form for a user. `username` is only editable on create (the
 * API has no rename endpoint). `password` is only collected on create — password resets go
 * through the separate `ResetPasswordDialog` (mirrors the monolith's `admin.js`: editing a
 * user and resetting its password are two distinct actions). The `availableRoles` input
 * enforces that an `admin` cannot grant `superadmin` (only a `superadmin` can).
 */
@Component({
  selector: 'app-user-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm {
  readonly user = input<User | null>(null);
  readonly availableRoles = input<readonly Role[]>(ALL_ROLES);
  readonly submitLabel = input('Guardar');
  readonly save = output<UserFormSubmission>();
  readonly cancelled = output<void>();

  protected readonly copy = USERS_COPY;
  protected readonly isEditing = computed(() => this.user() !== null);
  protected readonly roleLabel: Record<Role, string> = {
    editor: this.copy.roleEditor,
    admin: this.copy.roleAdmin,
    superadmin: this.copy.roleSuperadmin,
  };

  readonly form = new FormGroup<UserFormControls>({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    full_name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.email],
    }),
    role: new FormControl<Role>('editor', { nonNullable: true, validators: [Validators.required] }),
    is_active: new FormControl(true, { nonNullable: true }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10)],
    }),
    global_scope: new FormControl(false, { nonNullable: true }),
    journal_scopes: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const user = this.user();
      if (user) {
        this.form.reset({
          username: user.username,
          full_name: user.full_name,
          email: user.email ?? '',
          role: user.role,
          is_active: user.is_active,
          password: '',
          global_scope: user.global_scope,
          journal_scopes: user.journal_scopes.join(', '),
        });
        this.form.controls.username.disable();
        this.form.controls.password.disable();
      } else {
        this.form.reset({
          username: '',
          full_name: '',
          email: '',
          role: 'editor',
          is_active: true,
          password: '',
          global_scope: false,
          journal_scopes: '',
        });
        this.form.controls.username.enable();
        this.form.controls.password.enable();
      }
    });
  }

  private parseJournalSlugs(): string[] {
    return this.form.controls.journal_scopes
      .getRawValue()
      .split(',')
      .map((slug) => slug.trim())
      .filter((slug) => slug.length > 0);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const journalSlugs = this.parseJournalSlugs();
    const user = this.user();

    if (user) {
      this.save.emit({
        mode: 'update',
        payload: {
          full_name: value.full_name,
          email: value.email.trim() || null,
          role: value.role,
          is_active: value.is_active,
          global_scope: value.global_scope,
          journal_scopes: journalSlugs,
        },
      });
    } else {
      this.save.emit({
        mode: 'create',
        payload: {
          username: value.username,
          full_name: value.full_name,
          email: value.email.trim() || null,
          role: value.role,
          password: value.password,
          global_scope: value.global_scope,
          journal_scopes: journalSlugs,
        },
      });
    }
  }
}
