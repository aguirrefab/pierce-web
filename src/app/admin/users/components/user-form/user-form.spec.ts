import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { User } from '../../../../auth/data-access/user.model';
import { UserForm, UserFormSubmission } from './user-form';

const existingUser: User = {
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

describe('UserForm', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideNoopAnimations()] });
  });

  function fillInput(root: HTMLElement, selector: string, value: string): void {
    const input = root.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('create mode: username is editable and required with password', async () => {
    const fixture = TestBed.createComponent(UserForm);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const usernameInput = root.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    expect(usernameInput.disabled).toBe(false);

    let emitted: UserFormSubmission | undefined;
    fixture.componentInstance.save.subscribe((submission) => (emitted = submission));

    fillInput(root, 'input[formcontrolname="username"]', 'new_user');
    fillInput(root, 'input[formcontrolname="full_name"]', 'Nueva Persona');
    fillInput(root, 'input[formcontrolname="email"]', 'new@example.org');
    fillInput(root, 'input[formcontrolname="password"]', 'initialpass1');

    (root.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    expect(emitted).toEqual({
      mode: 'create',
      payload: {
        username: 'new_user',
        full_name: 'Nueva Persona',
        email: 'new@example.org',
        role: 'editor',
        password: 'initialpass1',
        global_scope: false,
        journal_scopes: [],
      },
    });
  });

  it('create mode: does not emit when the password is too short', async () => {
    const fixture = TestBed.createComponent(UserForm);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    let emitted: UserFormSubmission | undefined;
    fixture.componentInstance.save.subscribe((submission) => (emitted = submission));

    fillInput(root, 'input[formcontrolname="username"]', 'new_user');
    fillInput(root, 'input[formcontrolname="full_name"]', 'Nueva Persona');
    fillInput(root, 'input[formcontrolname="email"]', 'new@example.org');
    fillInput(root, 'input[formcontrolname="password"]', 'short');

    (root.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    expect(emitted).toBeUndefined();
    expect(root.textContent).toContain('Debe tener al menos 10 caracteres.');
  });

  it('edit mode: disables username and password, pre-fills fields, and parses journal_scopes', async () => {
    const fixture = TestBed.createComponent(UserForm);
    fixture.componentRef.setInput('user', existingUser);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const usernameInput = root.querySelector(
      'input[formcontrolname="username"]',
    ) as HTMLInputElement;
    expect(usernameInput.disabled).toBe(true);
    expect(usernameInput.value).toBe(existingUser.username);

    let emitted: UserFormSubmission | undefined;
    fixture.componentInstance.save.subscribe((submission) => (emitted = submission));

    fillInput(root, 'input[formcontrolname="full_name"]', 'Editor Editado');

    (root.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    expect(emitted).toEqual({
      mode: 'update',
      payload: {
        full_name: 'Editor Editado',
        email: existingUser.email,
        role: existingUser.role,
        is_active: existingUser.is_active,
        global_scope: existingUser.global_scope,
        journal_scopes: ['revista-x'],
      },
    });
  });

  it('only offers the roles passed through availableRoles (admin cannot grant superadmin)', async () => {
    const fixture = TestBed.createComponent(UserForm);
    fixture.componentRef.setInput('availableRoles', ['editor', 'admin']);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const select = root.querySelector('mat-select') as HTMLElement;
    select.click();
    await fixture.whenStable();

    const options = Array.from(document.querySelectorAll('mat-option')).map(
      (o) => o.textContent?.trim(),
    );
    expect(options).toEqual(['Editor/a', 'Administrador/a']);
  });

  it('emits cancelled when Cancelar is clicked', async () => {
    const fixture = TestBed.createComponent(UserForm);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    let cancelled = false;
    fixture.componentInstance.cancelled.subscribe(() => (cancelled = true));

    const cancelButton = Array.from(root.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cancelar'),
    ) as HTMLButtonElement;
    cancelButton.click();

    expect(cancelled).toBe(true);
  });
});
