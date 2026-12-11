import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '../../shared/api/api-base-url.token';
import { AuthService } from './auth.service';
import { User } from './user.model';

const BASE_URL = 'http://localhost:8000/api/v1';

const user: User = {
  id: 'u1',
  username: 'admin',
  full_name: 'Admin Uno',
  email: 'admin@example.org',
  role: 'admin',
  is_active: true,
  must_change_password: false,
  global_scope: true,
  journal_scopes: [],
  created_at: '2026-01-01T00:00:00Z',
  last_login_at: null,
};

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: BASE_URL },
      ],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('starts with no current user', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isAdmin()).toBe(false);
    expect(service.isSuperadmin()).toBe(false);
  });

  it('bootstrap sets the current user when /auth/status reports an authenticated session', async () => {
    const promise = service.bootstrap();
    httpMock.expectOne(`${BASE_URL}/auth/status`).flush({ authenticated: true, user });
    await promise;

    expect(service.currentUser()).toEqual(user);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.isSuperadmin()).toBe(false);
  });

  it('bootstrap resolves with no current user when /auth/status reports no session', async () => {
    const promise = service.bootstrap();
    httpMock.expectOne(`${BASE_URL}/auth/status`).flush({ authenticated: false, user: null });
    await promise;

    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('bootstrap never throws, even if the status probe fails', async () => {
    const promise = service.bootstrap();
    httpMock
      .expectOne(`${BASE_URL}/auth/status`)
      .flush('boom', { status: 500, statusText: 'Internal Server Error' });
    await expect(promise).resolves.toBeUndefined();

    expect(service.currentUser()).toBeNull();
  });

  it('login sets the current user on success', () => {
    service.login({ username: user.username, password: 'secretpass1' }).subscribe();

    const req = httpMock.expectOne(`${BASE_URL}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: user.username, password: 'secretpass1' });
    req.flush(user);

    expect(service.currentUser()).toEqual(user);
  });

  it('logout clears the current user', () => {
    service.login({ username: user.username, password: 'secretpass1' }).subscribe();
    httpMock.expectOne(`${BASE_URL}/auth/login`).flush(user);
    expect(service.isAuthenticated()).toBe(true);

    service.logout().subscribe();
    httpMock
      .expectOne(`${BASE_URL}/auth/logout`)
      .flush(null, { status: 204, statusText: 'No Content' });

    expect(service.currentUser()).toBeNull();
  });

  it('changePassword updates the current user from the response', () => {
    const updated: User = { ...user, must_change_password: false };
    service
      .changePassword({ current_password: 'old', new_password: 'newpassword1' })
      .subscribe();

    const req = httpMock.expectOne(`${BASE_URL}/auth/password`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ current_password: 'old', new_password: 'newpassword1' });
    req.flush(updated);

    expect(service.currentUser()).toEqual(updated);
  });

  it('mustChangePassword reflects the current user flag', () => {
    service.login({ username: user.username, password: 'secretpass1' }).subscribe();
    httpMock.expectOne(`${BASE_URL}/auth/login`).flush({ ...user, must_change_password: true });

    expect(service.mustChangePassword()).toBe(true);
  });

  it('clearSession clears the current user without an HTTP call', () => {
    service.login({ username: user.username, password: 'secretpass1' }).subscribe();
    httpMock.expectOne(`${BASE_URL}/auth/login`).flush(user);

    service.clearSession();

    expect(service.currentUser()).toBeNull();
  });

  it('isSuperadmin is true for a superadmin and false for an editor', () => {
    service.login({ username: user.username, password: 'secretpass1' }).subscribe();
    httpMock.expectOne(`${BASE_URL}/auth/login`).flush({ ...user, role: 'superadmin' });
    expect(service.isSuperadmin()).toBe(true);
    expect(service.isAdmin()).toBe(true);

    service.login({ username: user.username, password: 'secretpass1' }).subscribe();
    httpMock.expectOne(`${BASE_URL}/auth/login`).flush({ ...user, role: 'editor' });
    expect(service.isSuperadmin()).toBe(false);
    expect(service.isAdmin()).toBe(false);
  });
});
