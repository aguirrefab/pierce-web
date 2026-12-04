/** Role hierarchy: `editor` < `admin` < `superadmin` (per-journal scope for `editor`/`admin`). */
export type Role = 'editor' | 'admin' | 'superadmin';

export interface User {
  id: string;
  username: string;
  full_name: string;
  email: string | null;
  role: Role;
  is_active: boolean;
  must_change_password: boolean;
  global_scope: boolean;
  journal_scopes: string[];
  created_at: string;
  last_login_at: string | null;
}

/** `GET /auth/status` response shape. */
export interface AuthStatus {
  authenticated: boolean;
  user: User | null;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

/** Payload for `POST /admin/users` (admin role or above). */
export interface CreateUserPayload {
  username: string;
  full_name: string;
  email: string | null;
  role: Role;
  password: string;
  global_scope?: boolean;
  journal_scopes?: string[];
}

/** Payload for `PATCH /admin/users/{id}`: every field optional. */
export interface UpdateUserPayload {
  full_name?: string;
  email?: string | null;
  role?: Role;
  is_active?: boolean;
  global_scope?: boolean;
  journal_scopes?: string[];
}

/** Payload for `POST /admin/users/{id}/password` (admin reset, not self-service). */
export interface ResetPasswordPayload {
  new_password: string;
}
