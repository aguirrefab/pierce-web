import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Observable, of, throwError } from 'rxjs';
import { App } from './app';
import { AuthService } from './auth/data-access/auth.service';
import { User } from './auth/data-access/user.model';

/** Stands in for `AuthService` so the toolbar/sidenav can be driven without real HTTP. */
class FakeAuthService {
  private readonly userSignal = signal<User | null>(null);
  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);
  readonly isAdmin = computed(() => this.userSignal()?.role !== 'editor' && this.userSignal() !== null);
  readonly isSuperadmin = computed(() => this.userSignal()?.role === 'superadmin');
  readonly logoutSpy = vi.fn((): Observable<undefined> => of(undefined));

  setUser(user: User | null): void {
    this.userSignal.set(user);
  }

  logout() {
    return this.logoutSpy();
  }
}

const editorUser: User = {
  id: 'u1',
  username: 'editor1',
  full_name: 'Editora Uno',
  email: 'editor1@example.org',
  role: 'editor',
  is_active: true,
  must_change_password: false,
  global_scope: false,
  journal_scopes: [],
  created_at: '2026-01-01T00:00:00Z',
  last_login_at: null,
};

const adminUser: User = {
  ...editorUser,
  id: 'u2',
  username: 'admin1',
  full_name: 'Admin Uno',
  role: 'admin',
};
const superadminUser: User = {
  ...editorUser,
  id: 'u3',
  username: 'super1',
  full_name: 'Super Uno',
  role: 'superadmin',
};

describe('App', () => {
  let fakeAuth: FakeAuthService;

  beforeEach(async () => {
    fakeAuth = new FakeAuthService();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        { provide: AuthService, useValue: fakeAuth },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders the app brand link', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.app-shell__brand')?.textContent).toContain('PIERCE');
  });

  it('does not show the user menu or side nav when there is no session', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.app-shell__user-trigger')).toBeFalsy();
    expect(compiled.querySelector('mat-sidenav')).toBeFalsy();
  });

  it('shows the user name and the side nav placeholder entries for a signed-in user', async () => {
    fakeAuth.setUser(editorUser);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Editora Uno');
    expect(root.textContent).toContain('Proyectos');
    expect(root.textContent).toContain('Revistas');
    expect(root.textContent).toContain('Búsqueda');
    expect(root.textContent).toContain('Administración');
  });

  it('shows the email and role inside the user menu once it is opened', async () => {
    fakeAuth.setUser(adminUser);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.app-shell__user-trigger',
    );
    trigger?.click();
    await fixture.whenStable();
    const identity = document.querySelector('.app-shell__menu-identity');
    expect(identity?.textContent).toContain('admin1');
    expect(identity?.textContent).toContain('Administrador/a');
  });

  it('shows the Usuarios link for an admin but not the Auditoría link', async () => {
    fakeAuth.setUser(adminUser);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.app-shell__user-trigger',
    );
    trigger?.click();
    await fixture.whenStable();
    expect(document.body.textContent).toContain('Usuarios');
    expect(document.body.textContent).not.toContain('Auditoría');
  });

  it('shows both the Usuarios and Auditoría links for a superadmin', async () => {
    fakeAuth.setUser(superadminUser);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.app-shell__user-trigger',
    );
    trigger?.click();
    await fixture.whenStable();
    expect(document.body.textContent).toContain('Usuarios');
    expect(document.body.textContent).toContain('Auditoría');
  });

  it('hides the Usuarios link for a plain editor', async () => {
    fakeAuth.setUser(editorUser);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.app-shell__user-trigger',
    );
    trigger?.click();
    await fixture.whenStable();
    expect(document.body.textContent).not.toContain('Usuarios');
  });

  it('logs out through AuthService and navigates to the login page', () => {
    fakeAuth.setUser(editorUser);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.logout();
    expect(fakeAuth.logoutSpy).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });

  it('stays on the current page when logout fails', () => {
    fakeAuth.setUser(editorUser);
    fakeAuth.logoutSpy.mockReturnValueOnce(throwError(() => new Error('network')));
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.logout();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('navigates to /change-password from the user menu', () => {
    fakeAuth.setUser(editorUser);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.goToChangePassword();
    expect(navigateSpy).toHaveBeenCalledWith('/change-password');
  });
});
