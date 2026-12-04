import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { API_BASE_URL } from '../../../../shared/api/api-base-url.token';
import { AuditEntry } from '../../data-access/audit.model';
import { AuditLogContainer } from './audit-log.container';

const BASE_URL = 'http://localhost:8000/api/v1';

const entry: AuditEntry = {
  id: 'a1',
  created_at: '2026-01-01T00:00:00Z',
  username: 'super1',
  action: 'user.create',
  object_type: 'user',
  object_id: 'u2',
};

describe('AuditLogContainer', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        { provide: API_BASE_URL, useValue: BASE_URL },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads and renders audit entries', async () => {
    const fixture = TestBed.createComponent(AuditLogContainer);
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/audit`).flush([entry]);
    TestBed.tick();
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('super1');
    expect(text).toContain('user.create');
  });

  it('shows the empty state when there are no audit entries', async () => {
    const fixture = TestBed.createComponent(AuditLogContainer);
    TestBed.tick();
    httpMock.expectOne(`${BASE_URL}/admin/audit`).flush([]);
    TestBed.tick();
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Todavía no hay registros de auditoría',
    );
  });
});
