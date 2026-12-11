import { Component } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { API_BASE_URL } from '../../../shared/api/api-base-url.token';
import { apiErrorInterceptor } from '../../../shared/api/api-error.interceptor';
import { LoginContainer } from './login.container';

const BASE_URL = 'http://localhost:8000/api/v1';

/** Matches every navigation `LoginContainer` can trigger, so `navigateByUrl` never rejects. */
@Component({ template: '' })
class BlankStubComponent {}

function configureTestBed(returnUrl: string | null) {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([apiErrorInterceptor])),
      provideHttpClientTesting(),
      provideRouter([{ path: '**', component: BlankStubComponent }]),
      provideNoopAnimations(),
      { provide: API_BASE_URL, useValue: BASE_URL },
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: { queryParamMap: convertToParamMap(returnUrl ? { returnUrl } : {}) },
        },
      },
    ],
  });
}

function submit(fixture: ReturnType<typeof TestBed.createComponent>): void {
  (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(
    new Event('submit', { cancelable: true }),
  );
}

function userResponse() {
  return {
    id: 'u1',
    username: 'admin',
    full_name: 'Admin',
    email: 'admin@example.org',
    role: 'admin',
    is_active: true,
    must_change_password: false,
    global_scope: true,
    journal_scopes: [],
    created_at: '2026-01-01T00:00:00Z',
    last_login_at: null,
  };
}

describe('LoginContainer', () => {
  let httpMock: HttpTestingController;

  afterEach(() => {
    httpMock.verify();
  });

  it('renders the brand title and the login form', async () => {
    configureTestBed(null);
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('PIERCE');
    expect(root.querySelector('input[formcontrolname="username"]')).toBeTruthy();
  });

  it('shows required field errors when submitting an empty form', async () => {
    configureTestBed(null);
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();

    submit(fixture);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Ingresá tu usuario.');
  });

  it('logs in and redirects to returnUrl on success', async () => {
    configureTestBed('/admin/users');
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');

    const root = fixture.nativeElement as HTMLElement;
    const usernameInput = root.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    const passwordInput = root.querySelector(
      'input[formcontrolname="password"]',
    ) as HTMLInputElement;
    usernameInput.value = 'admin';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'secretpass1';
    passwordInput.dispatchEvent(new Event('input'));

    submit(fixture);
    await fixture.whenStable();

    const req = httpMock.expectOne(`${BASE_URL}/auth/login`);
    expect(req.request.body).toEqual({ username: 'admin', password: 'secretpass1' });
    req.flush(userResponse());
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith('/admin/users');
  });

  it('ignores an external returnUrl and falls back to / (open-redirect guard)', async () => {
    configureTestBed('https://evil.example/phish');
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');

    const root = fixture.nativeElement as HTMLElement;
    const usernameInput = root.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    const passwordInput = root.querySelector(
      'input[formcontrolname="password"]',
    ) as HTMLInputElement;
    usernameInput.value = 'admin';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'secretpass1';
    passwordInput.dispatchEvent(new Event('input'));

    submit(fixture);
    await fixture.whenStable();

    httpMock.expectOne(`${BASE_URL}/auth/login`).flush(userResponse());
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith('/');
  });

  it('shows the invalid-credentials message on a 401', async () => {
    configureTestBed(null);
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const usernameInput = root.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    const passwordInput = root.querySelector(
      'input[formcontrolname="password"]',
    ) as HTMLInputElement;
    usernameInput.value = 'admin';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'wrongpassword';
    passwordInput.dispatchEvent(new Event('input'));

    submit(fixture);
    await fixture.whenStable();

    httpMock
      .expectOne(`${BASE_URL}/auth/login`)
      .flush(
        { error: { code: 'unauthorized', message: 'Credenciales inválidas.' } },
        { status: 401, statusText: 'Unauthorized' },
      );
    await fixture.whenStable();

    expect(root.textContent).toContain('Usuario o contraseña incorrectos');
  });

  it('shows the too-many-attempts message on a 429', async () => {
    configureTestBed(null);
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const usernameInput = root.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    const passwordInput = root.querySelector(
      'input[formcontrolname="password"]',
    ) as HTMLInputElement;
    usernameInput.value = 'admin';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'secretpass1';
    passwordInput.dispatchEvent(new Event('input'));

    submit(fixture);
    await fixture.whenStable();

    httpMock
      .expectOne(`${BASE_URL}/auth/login`)
      .flush(
        { error: { code: 'too_many_attempts', message: 'Demasiados intentos.' } },
        { status: 429, statusText: 'Too Many Requests' },
      );
    await fixture.whenStable();

    expect(root.textContent).toContain('Demasiados intentos, probá de nuevo en unos minutos');
  });

  it('disables the submit button while the request is pending', async () => {
    configureTestBed(null);
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const usernameInput = root.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    const passwordInput = root.querySelector(
      'input[formcontrolname="password"]',
    ) as HTMLInputElement;
    usernameInput.value = 'admin';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'secretpass1';
    passwordInput.dispatchEvent(new Event('input'));

    submit(fixture);
    await fixture.whenStable();

    const submitButton = root.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);

    httpMock.expectOne(`${BASE_URL}/auth/login`).flush(userResponse());
    await fixture.whenStable();
  });

  it('toggles password visibility', async () => {
    configureTestBed(null);
    httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(LoginContainer);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const passwordInput = root.querySelector(
      'input[formcontrolname="password"]',
    ) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    const toggleButton = root.querySelector(
      'button[aria-label="Mostrar contraseña"]',
    ) as HTMLButtonElement;
    toggleButton.click();
    await fixture.whenStable();

    expect(passwordInput.type).toBe('text');
  });
});
