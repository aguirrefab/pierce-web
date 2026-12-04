import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '../../../shared/api/api-base-url.token';
import { AuditEntry } from './audit.model';
import { AuditService } from './audit.service';

const BASE_URL = 'http://localhost:8000/api/v1';

const entry: AuditEntry = {
  id: 'a1',
  created_at: '2026-01-01T00:00:00Z',
  username: 'super1',
  action: 'user.create',
  object_type: 'user',
  object_id: 'u2',
};

describe('AuditService', () => {
  let service: AuditService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: BASE_URL },
      ],
    });
    service = TestBed.inject(AuditService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('lists audit entries', () => {
    let result: AuditEntry[] | undefined;
    service.list().subscribe((entries) => (result = entries));

    const req = httpMock.expectOne(`${BASE_URL}/admin/audit`);
    expect(req.request.method).toBe('GET');
    req.flush([entry]);

    expect(result).toEqual([entry]);
  });
});
