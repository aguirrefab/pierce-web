import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { AuthService } from '../../auth/data-access/auth.service';
import { ToastService } from '../notifications/toast.service';
import { apiErrorInterceptor } from './api-error.interceptor';
import { authSessionInterceptor } from './auth-session.interceptor';
import { ApiError } from './api-error.model';

describe('authSessionInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let auth: AuthService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authSessionInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNoopAnimations(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function flushError(url: string, status: number, code: string): void {
    httpMock
      .expectOne(url)
      .flush({ error: { code, message: 'mensaje' } }, { status, statusText: 'Error' });
  }

  it('clears the session and redirects to /login (with returnUrl) on a 401 from a protected endpoint', () => {
    const clearSpy = vi.spyOn(auth, 'clearSession');
    const navigateSpy = vi.spyOn(router, 'navigate');
    let caught: unknown;

    http.get('http://api/admin/users').subscribe({ error: (error: unknown) => (caught = error) });
    flushError('http://api/admin/users', 401, 'unauthorized');

    expect(clearSpy).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(
      ['/login'],
      expect.objectContaining({ queryParams: expect.objectContaining({ returnUrl: expect.any(String) }) }),
    );
    expect(caught).toBeInstanceOf(ApiError);
  });

  it('does not redirect on a 401 from the /auth/status bootstrap probe', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    http.get('http://api/auth/status').subscribe({ error: () => undefined });
    flushError('http://api/auth/status', 401, 'unauthorized');

    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('does not redirect on a 401 from /auth/login', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    http.post('http://api/auth/login', {}).subscribe({ error: () => undefined });
    flushError('http://api/auth/login', 401, 'unauthorized');

    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('shows a toast on a 403 forbidden response', () => {
    const toast = TestBed.inject(ToastService);
    const toastSpy = vi.spyOn(toast, 'fromApiError');

    http.post('http://api/admin/users', {}).subscribe({ error: () => undefined });
    flushError('http://api/admin/users', 403, 'forbidden');

    expect(toastSpy).toHaveBeenCalled();
  });

  it('shows a toast on a 403 csrf_header_required response', () => {
    const toast = TestBed.inject(ToastService);
    const toastSpy = vi.spyOn(toast, 'fromApiError');

    http.post('http://api/admin/users', {}).subscribe({ error: () => undefined });
    flushError('http://api/admin/users', 403, 'csrf_header_required');

    expect(toastSpy).toHaveBeenCalled();
  });

  it('does not redirect or toast on an unrelated error (e.g. 404)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const toast = TestBed.inject(ToastService);
    const toastSpy = vi.spyOn(toast, 'fromApiError');

    http.get('http://api/admin/users/missing').subscribe({ error: () => undefined });
    flushError('http://api/admin/users/missing', 404, 'not_found');

    expect(navigateSpy).not.toHaveBeenCalled();
    expect(toastSpy).not.toHaveBeenCalled();
  });
});
