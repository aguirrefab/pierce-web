import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { API_BASE_URL } from '../../../shared/api/api-base-url.token';
import { apiErrorInterceptor } from '../../../shared/api/api-error.interceptor';
import { AuthService } from '../../data-access/auth.service';
import { ChangePasswordContainer } from './change-password.container';

const BASE_URL = 'http://localhost:8000/api/v1';

function updatedUser() {
  return {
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
}

function fillAndSubmit(
  fixture: ComponentFixture<ChangePasswordContainer>,
  current: string,
  next: string,
): void {
  const root = fixture.nativeElement as HTMLElement;
  const currentInput = root.querySelector(
    'input[formcontrolname="current_password"]',
  ) as HTMLInputElement;
  const newInput = root.querySelector(
    'input[formcontrolname="new_password"]',
  ) as HTMLInputElement;
  currentInput.value = current;
  currentInput.dispatchEvent(new Event('input'));
  newInput.value = next;
  newInput.dispatchEvent(new Event('input'));
  (root.querySelector('form') as HTMLFormElement).dispatchEvent(
    new Event('submit', { cancelable: true }),
  );
}

describe('ChangePasswordContainer', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNoopAnimations(),
        { provide: API_BASE_URL, useValue: BASE_URL },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('submits the change-password request and navigates home on success', async () => {
    const fixture = TestBed.createComponent(ChangePasswordContainer);
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    fillAndSubmit(fixture, 'oldpassword1', 'newpassword123');
    await fixture.whenStable();

    const req = httpMock.expectOne(`${BASE_URL}/auth/password`);
    expect(req.request.body).toEqual({
      current_password: 'oldpassword1',
      new_password: 'newpassword123',
    });
    req.flush(updatedUser());
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith('/');
  });

  it('shows the wrong-current-password message on a 401', async () => {
    const fixture = TestBed.createComponent(ChangePasswordContainer);
    await fixture.whenStable();

    fillAndSubmit(fixture, 'wrongpass1', 'newpassword123');
    await fixture.whenStable();

    httpMock
      .expectOne(`${BASE_URL}/auth/password`)
      .flush(
        { error: { code: 'unauthorized', message: 'Credenciales inválidas.' } },
        { status: 401, statusText: 'Unauthorized' },
      );
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'La contraseña actual no es correcta.',
    );
  });

  it('shows a validation error and makes no request when the new password is too short', async () => {
    const fixture = TestBed.createComponent(ChangePasswordContainer);
    await fixture.whenStable();

    fillAndSubmit(fixture, 'oldpassword1', 'short');
    await fixture.whenStable();

    httpMock.expectNone(`${BASE_URL}/auth/password`);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Debe tener al menos 10 caracteres.',
    );
  });

  it('shows the forced notice and hides the cancel button when a password change is required', async () => {
    const auth = TestBed.inject(AuthService);
    vi.spyOn(auth, 'mustChangePassword').mockReturnValue(true);

    const fixture = TestBed.createComponent(ChangePasswordContainer);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.textContent).toContain('Tu contraseña es temporal');
    const cancelButton = Array.from(root.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cancelar'),
    );
    expect(cancelButton).toBeUndefined();
  });
});
