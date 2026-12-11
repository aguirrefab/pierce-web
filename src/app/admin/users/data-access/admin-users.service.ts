import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../shared/api/api-base-url.token';
import {
  CreateUserPayload,
  ResetPasswordPayload,
  UpdateUserPayload,
  User,
} from '../../../auth/data-access/user.model';

/** HTTP client for the admin-only `/admin/users` endpoints. */
@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  list(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/admin/users`);
  }

  create(payload: CreateUserPayload): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/admin/users`, payload);
  }

  update(id: string, payload: UpdateUserPayload): Observable<User> {
    return this.http.patch<User>(`${this.baseUrl}/admin/users/${id}`, payload);
  }

  resetPassword(id: string, payload: ResetPasswordPayload): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/admin/users/${id}/password`, payload);
  }
}
