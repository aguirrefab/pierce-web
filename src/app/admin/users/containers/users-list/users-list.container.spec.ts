import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { AuthService } from '../../../../auth/data-access/auth.service';
import { User } from '../../../../auth/data-access/user.model';
import { API_BASE_URL } from '../../../../shared/api/api-base-url.token';
import { apiErrorInterceptor } from '../../../../shared/api/api-error.interceptor';
import { ToastService } from '../../../../shared/notifications/toast.service';
import { UsersListContainer } from './users-list.container';

const BASE_URL = 'http://localhost:8000/api/v1';

const adminUser: User = {
  id: 'admin-1',
  username: 'admin1',
  full_name: 'Admin Uno',
  email: 'admin1@example.org',
  role: 'admin',
  is_active: true,
  must_change_password: false,
  global_scope: true,
  journal_scopes: [],
  created_at: '2026-01-01T00:00:00Z',
  last_login_at: null,
};

const editorUser: User = {
  ...adminUser,
  id: 'editor-1',
  username: 'editor1',
  role: 'editor',
};

const superadminUser: User = {
  ...adminUser,
  id: 'super-1',
  username: 'super1',
  role: 'superadmin',
};

class FakeAuthService {
  private readonly userSignal = signal<User | null>(adminUser);
  readonly currentUser = this.userSignal.asReadonly();
  readonly isSuperadmin = () => this.userSignal()?.role === 'superadmin';
  readonly isAdmin = () => this.userSignal()?.role !== 'editor';

  setUser(user: User | null): void {
    this.userSignal.set(user);
  }
}

describe('UsersListContainer', () => {
  let httpMock: HttpTestingController;
  let fakeAuth: FakeAuthService;

  beforeEach(() => {
    fakeAuth = new FakeAuthService();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNoopAnimations(),
        { provide: API_BASE_URL, useValue: BASE_URL },
        { provide: AuthService, useValue: fakeAuth },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads and renders the users list', async () => {
    const fixture = TestBed.createComponent(UsersListContainer);
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/users`).flush([editorUser]);
    TestBed.tick();
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('editor1');
    expect(text).toContain('Editor/a');
  });

  it('shows the empty state when there are no users', async () => {
    const fixture = TestBed.createComponent(UsersListContainer);
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/users`).flush([]);
    TestBed.tick();
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Todavía no hay usuarios',
    );
  });

  it('hides row actions for the current user\'s own row', async () => {
    const fixture = TestBed.createComponent(UsersListContainer);
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/users`).flush([adminUser]);
    TestBed.tick();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector(`button[aria-label="Editar ${adminUser.username}"]`)).toBeFalsy();
  });

  it('hides row actions for a superadmin row when the current user is only an admin', async () => {
    const fixture = TestBed.createComponent(UsersListContainer);
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/users`).flush([superadminUser]);
    TestBed.tick();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(
      root.querySelector(`button[aria-label="Editar ${superadminUser.username}"]`),
    ).toBeFalsy();
  });

  it('creates a user through the dialog, offering only editor/admin roles for an admin actor', async () => {
    const fixture = TestBed.createComponent(UsersListContainer);
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/users`).flush([]);
    TestBed.tick();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const newUserButton = Array.from(root.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Nuevo usuario'),
    ) as HTMLButtonElement;
    newUserButton.click();
    TestBed.tick();
    await fixture.whenStable();

    const select = document.querySelector('mat-select') as HTMLElement;
    select.click();
    await fixture.whenStable();
    const options = Array.from(document.querySelectorAll('mat-option')).map((o) =>
      o.textContent?.trim(),
    );
    expect(options).toEqual(['Editor/a', 'Administrador/a']);
  });

  it('shows a dedicated toast when the username is already taken (409)', async () => {
    const fixture = TestBed.createComponent(UsersListContainer);
    const toast = TestBed.inject(ToastService);
    const errorSpy = vi.spyOn(toast, 'error');
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/users`).flush([]);
    TestBed.tick();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const newUserButton = Array.from(root.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Nuevo usuario'),
    ) as HTMLButtonElement;
    newUserButton.click();
    TestBed.tick();
    await fixture.whenStable();

    const form = document.querySelector('app-user-form') as HTMLElement;
    const usernameInput = form.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    const fullNameInput = form.querySelector(
      'input[formcontrolname="full_name"]',
    ) as HTMLInputElement;
    const emailInput = form.querySelector('input[formcontrolname="email"]') as HTMLInputElement;
    const passwordInput = form.querySelector(
      'input[formcontrolname="password"]',
    ) as HTMLInputElement;

    usernameInput.value = 'editor1';
    usernameInput.dispatchEvent(new Event('input'));
    fullNameInput.value = 'Otra Persona';
    fullNameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'otra@example.org';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'initialpass1';
    passwordInput.dispatchEvent(new Event('input'));

    (form.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    TestBed.tick();
    await fixture.whenStable();

    httpMock
      .expectOne({ url: `${BASE_URL}/admin/users`, method: 'POST' })
      .flush(
        { error: { code: 'username_taken', message: 'Username already taken.' } },
        { status: 409, statusText: 'Conflict' },
      );
    TestBed.tick();
    await fixture.whenStable();

    expect(errorSpy).toHaveBeenCalledWith('Ya existe un usuario con ese nombre de usuario.');
  });
});
