import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { AuthService } from '../data-access/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  function setup(isAuthenticated: boolean, mustChangePassword = false) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => isAuthenticated,
            mustChangePassword: () => mustChangePassword,
          },
        },
      ],
    });
  }

  it('allows navigation when a session user is present', () => {
    setup(true);
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/proyectos' } as never),
    );
    expect(result).toBe(true);
  });

  it('redirects to /login with returnUrl when there is no session', () => {
    setup(false);
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/proyectos/j1' } as never),
    );
    expect(result).toBeInstanceOf(UrlTree);
    const router = TestBed.inject(Router);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login?returnUrl=%2Fproyectos%2Fj1');
  });

  it('redirects to /change-password when the session must change its password', () => {
    setup(true, true);
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/proyectos' } as never),
    );
    expect(result).toBeInstanceOf(UrlTree);
    const router = TestBed.inject(Router);
    expect(router.serializeUrl(result as UrlTree)).toBe('/change-password');
  });

  it('allows navigation to /change-password itself when a password change is required', () => {
    setup(true, true);
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/change-password' } as never),
    );
    expect(result).toBe(true);
  });
});
