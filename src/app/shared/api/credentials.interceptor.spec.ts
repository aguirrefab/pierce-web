import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { credentialsInterceptor } from './credentials.interceptor';

describe('credentialsInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([credentialsInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('sends withCredentials on a GET request', () => {
    http.get('http://api/auth/status').subscribe();
    const req = httpMock.expectOne('http://api/auth/status');
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('adds the X-Requested-With header on a mutating request', () => {
    http.post('http://api/auth/login', { username: 'x' }).subscribe();
    const req = httpMock.expectOne('http://api/auth/login');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.get('X-Requested-With')).toBe('XMLHttpRequest');
    req.flush({});
  });

  it('adds the header on GET requests too (harmless, consistent with the API contract)', () => {
    http.get('http://api/auth/status').subscribe();
    const req = httpMock.expectOne('http://api/auth/status');
    expect(req.request.headers.get('X-Requested-With')).toBe('XMLHttpRequest');
    req.flush({});
  });
});
