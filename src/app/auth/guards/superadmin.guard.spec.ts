import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { AuthService } from '../data-access/auth.service';
import { superadminGuard } from './superadmin.guard';

describe('superadminGuard', () => {
  function setup(isSuperadmin: boolean) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isSuperadmin: () => isSuperadmin } },
      ],
    });
  }

  it('allows navigation for a superadmin', () => {
    setup(true);
    const result = TestBed.runInInjectionContext(() => superadminGuard({} as never, {} as never));
    expect(result).toBe(true);
  });

  it('redirects a non-superadmin to /', () => {
    setup(false);
    const result = TestBed.runInInjectionContext(() => superadminGuard({} as never, {} as never));
    expect(result).toBeInstanceOf(UrlTree);
    const router = TestBed.inject(Router);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });
});
