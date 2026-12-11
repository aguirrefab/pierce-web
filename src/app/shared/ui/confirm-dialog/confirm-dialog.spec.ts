import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ConfirmDialog, ConfirmDialogData } from './confirm-dialog';

describe('ConfirmDialog', () => {
  function setup(data: ConfirmDialogData, closeSpy = vi.fn()) {
    TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: closeSpy } },
      ],
    });
    return TestBed.createComponent(ConfirmDialog);
  }

  it('renders the title and message', async () => {
    const fixture = setup({ title: 'Desactivar usuario', message: '¿Confirmás?' });
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Desactivar usuario');
    expect(root.textContent).toContain('¿Confirmás?');
  });

  it('closes with true when confirmed', async () => {
    const closeSpy = vi.fn();
    const fixture = setup({ title: 't', message: 'm' }, closeSpy);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const confirmButton = Array.from(root.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Continuar'),
    ) as HTMLButtonElement;
    confirmButton.click();
    expect(closeSpy).toHaveBeenCalledWith(true);
  });

  it('closes with false when cancelled', async () => {
    const closeSpy = vi.fn();
    const fixture = setup({ title: 't', message: 'm' }, closeSpy);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const cancelButton = Array.from(root.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cancelar'),
    ) as HTMLButtonElement;
    cancelButton.click();
    expect(closeSpy).toHaveBeenCalledWith(false);
  });
});
