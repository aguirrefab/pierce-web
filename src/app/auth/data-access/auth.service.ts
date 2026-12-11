import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom, Observable, tap } from 'rxjs';
import { API_BASE_URL } from '../../shared/api/api-base-url.token';
import { AuthStatus, ChangePasswordPayload, LoginPayload, Role, User } from './user.model';

const ROLE_RANK: Record<Role, number> = { editor: 1, admin: 2, superadmin: 3 };

/**
 * Session-cookie auth state. `currentUser` is populated once at app start via
 * `GET /auth/status` (see {@link bootstrap} and the `provideAppInitializer` call in
 * `app.config.ts`), and kept in sync by `login`/`logout`/`changePassword`.
 * `authSessionInterceptor` calls {@link clearSession} on an unexpected 401 from any other
 * endpoint (expired/invalidated session).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  private readonly currentUserSignal = signal<User | null>(null);
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly mustChangePassword = computed(() => this.currentUserSignal()?.must_change_password ?? false);
  readonly isAdmin = computed(() => this.hasRoleAtLeast('admin'));
  readonly isSuperadmin = computed(() => this.hasRoleAtLeast('superadmin'));

  private hasRoleAtLeast(minimum: Role): boolean {
    const role = this.currentUserSignal()?.role;
    return role !== undefined && ROLE_RANK[role] >= ROLE_RANK[minimum];
  }

  /** `GET /auth/status`; always 200, `{ authenticated: false, user: null }` with no session. */
  status(): Observable<AuthStatus> {
    return this.http.get<AuthStatus>(`${this.baseUrl}/auth/status`);
  }

  /** `GET /auth/me`; `401 unauthorized` when there is no valid session. */
  me(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/auth/me`);
  }

  /** Runs once at app start (`provideAppInitializer`). Never throws on a failed status probe. */
  async bootstrap(): Promise<void> {
    try {
      const { user } = await firstValueFrom(this.status());
      this.currentUserSignal.set(user);
    } catch {
      this.currentUserSignal.set(null);
    }
  }

  login(payload: LoginPayload): Observable<User> {
    return this.http
      .post<User>(`${this.baseUrl}/auth/login`, payload)
      .pipe(tap((user) => this.currentUserSignal.set(user)));
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${this.baseUrl}/auth/logout`, {})
      .pipe(tap(() => this.currentUserSignal.set(null)));
  }

  changePassword(payload: ChangePasswordPayload): Observable<User> {
    return this.http
      .post<User>(`${this.baseUrl}/auth/password`, payload)
      .pipe(tap((user) => this.currentUserSignal.set(user)));
  }

  /** Clears local auth state without calling the API (used on an unexpected 401). */
  clearSession(): void {
    this.currentUserSignal.set(null);
  }
}
