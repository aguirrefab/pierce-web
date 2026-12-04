import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '../../../shared/api/api-base-url.token';
import { User } from '../../../auth/data-access/user.model';
import { AdminUsersService } from './admin-users.service';

const BASE_URL = 'http://localhost:8000/api/v1';

const user: User = {
  id: 'u1',
  username: 'editor1',
  full_name: 'Editor Uno',
  email: 'editor1@example.org',
  role: 'editor',
  is_active: true,
  must_change_password: false,
  global_scope: false,
  journal_scopes: ['revista-x'],
  created_at: '2026-01-01T00:00:00Z',
  last_login_at: null,
};

describe('AdminUsersService', () => {
  let service: AdminUsersService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: BASE_URL },
      ],
    });
    service = TestBed.inject(AdminUsersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('lists users', () => {
    let result: User[] | undefined;
    service.list().subscribe((users) => (result = users));

    const req = httpMock.expectOne(`${BASE_URL}/admin/users`);
    expect(req.request.method).toBe('GET');
    req.flush([user]);

    expect(result).toEqual([user]);
  });

  it('creates a user', () => {
    const payload = {
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      password: 'initialpass1',
    };
    let result: User | undefined;
    service.create(payload).subscribe((u) => (result = u));

    const req = httpMock.expectOne(`${BASE_URL}/admin/users`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(user, { status: 201, statusText: 'Created' });

    expect(result).toEqual(user);
  });

  it('patches a user', () => {
    let result: User | undefined;
    service.update('u1', { role: 'admin', is_active: false }).subscribe((u) => (result = u));

    const req = httpMock.expectOne(`${BASE_URL}/admin/users/u1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ role: 'admin', is_active: false });
    req.flush({ ...user, role: 'admin', is_active: false });

    expect(result?.role).toBe('admin');
  });

  it('resets a password', () => {
    let completed = false;
    service.resetPassword('u1', { new_password: 'resetpassword1' }).subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${BASE_URL}/admin/users/u1/password`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ new_password: 'resetpassword1' });
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completed).toBe(true);
  });
});
