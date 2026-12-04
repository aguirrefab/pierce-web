import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ComingSoonContainer } from './coming-soon.container';

describe('ComingSoonContainer', () => {
  function setup(data: Record<string, string>) {
    TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { snapshot: { data } } },
      ],
    });
    return TestBed.createComponent(ComingSoonContainer);
  }

  it('shows the generic "Próximamente" copy with no route data', async () => {
    const fixture = setup({});
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Próximamente');
  });

  it('shows the route-provided title and description', async () => {
    const fixture = setup({ title: 'Revistas', description: 'Todavía no implementado.' });
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Revistas');
    expect(text).toContain('Todavía no implementado.');
  });
});
