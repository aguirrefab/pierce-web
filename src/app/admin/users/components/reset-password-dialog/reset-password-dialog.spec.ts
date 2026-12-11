import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { User } from '../../../../auth/data-access/user.model';
import { ResetPasswordDialog } from './reset-password-dialog';

const user: User = {
  id: 'u1',
  username: 'editor1',
  full_name: 'Editor Uno',
  email: 'editor1@example.org',
  role: 'editor',
  is_active: true,
  must_change_password: false,
  global_scope: false,
  journal_scopes: [],
  created_at: '2026-01-01T00:00:00Z',
  last_login_at: null,
};

describe('ResetPasswordDialog', () => {
  function setup(closeSpy = vi.fn()) {
    TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        { provide: MAT_DIALOG_DATA, useValue: { user } },
        { provide: MatDialogRef, useValue: { close: closeSpy } },
      ],
    });
    return TestBed.createComponent(ResetPasswordDialog);
  }

  it('closes with the new password on a valid submit', async () => {
    const closeSpy = vi.fn();
    const fixture = setup(closeSpy);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const input = root.querySelector(
      'input[formcontrolname="new_password"]',
    ) as HTMLInputElement;
    input.value = 'resetpassword1';
    input.dispatchEvent(new Event('input'));

    (root.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    expect(closeSpy).toHaveBeenCalledWith('resetpassword1');
  });

  it('does not close when the password is too short', async () => {
    const closeSpy = vi.fn();
    const fixture = setup(closeSpy);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const input = root.querySelector(
      'input[formcontrolname="new_password"]',
    ) as HTMLInputElement;
    input.value = 'short';
    input.dispatchEvent(new Event('input'));

    (root.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    expect(closeSpy).not.toHaveBeenCalled();
  });
});
