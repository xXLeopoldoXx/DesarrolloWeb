import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

describe('authInterceptor', () => {
  let http: HttpClient;
  let mock: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    mock = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => mock.verify());

  it('no adjunta token si no hay sesion', () => {
    http.get(`${environment.apiUrl}/productos`).subscribe();
    const req = mock.expectOne(`${environment.apiUrl}/productos`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('adjunta Bearer solo a la API propia y no al login', () => {
    (auth as unknown as { _token: { set(v: string): void } })._token.set('token-de-prueba');

    http.get(`${environment.apiUrl}/productos`).subscribe();
    const propia = mock.expectOne(`${environment.apiUrl}/productos`);
    expect(propia.request.headers.get('Authorization')).toBe('Bearer token-de-prueba');
    propia.flush([]);

    http.get('https://otro-dominio.example/datos').subscribe();
    const externa = mock.expectOne('https://otro-dominio.example/datos');
    expect(externa.request.headers.has('Authorization')).toBe(false);
    externa.flush({});

    http.post(`${environment.apiUrl}/auth/login`, {}).subscribe();
    const login = mock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(login.request.headers.has('Authorization')).toBe(false);
    login.flush({});
  });

  it('limpia la sesion ante un 401 de la API', () => {
    (auth as unknown as { _token: { set(v: string): void } })._token.set('token-vencido');
    http.get(`${environment.apiUrl}/productos`).subscribe({ error: () => undefined });
    mock.expectOne(`${environment.apiUrl}/productos`)
      .flush({ codigo: 'NO_AUTENTICADO' }, { status: 401, statusText: 'Unauthorized' });
    expect(auth.token()).toBeNull();
  });
});
