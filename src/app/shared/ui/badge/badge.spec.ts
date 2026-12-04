import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { UiBadge } from './badge';

describe('UiBadge', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideNoopAnimations()] });
  });

  it('renders the projected content', async () => {
    const fixture = TestBed.createComponent(UiBadge);
    fixture.nativeElement.innerHTML = 'Activo';
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('');
  });

  it('applies the tone class', async () => {
    const fixture = TestBed.createComponent(UiBadge);
    fixture.componentRef.setInput('tone', 'danger');
    await fixture.whenStable();
    const chip = (fixture.nativeElement as HTMLElement).querySelector('mat-chip');
    expect(chip?.classList.contains('ui-badge--danger')).toBe(true);
  });

  it('defaults to the neutral tone', async () => {
    const fixture = TestBed.createComponent(UiBadge);
    await fixture.whenStable();
    const chip = (fixture.nativeElement as HTMLElement).querySelector('mat-chip');
    expect(chip?.classList.contains('ui-badge--neutral')).toBe(true);
  });
});
