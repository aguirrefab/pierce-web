import { Role } from './user.model';

const ROLE_LABEL: Record<Role, string> = {
  editor: 'Editor/a',
  admin: 'Administrador/a',
  superadmin: 'Superadministrador/a',
};

/** Display label for a {@link Role}. */
export function roleLabel(role: Role): string {
  return ROLE_LABEL[role];
}

/** Formats `User.last_login_at`, or the "never logged in" copy when it's `null`. */
export function formatLastLogin(value: string | null): string {
  if (!value) {
    return 'Nunca';
  }
  return new Date(value).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
}
