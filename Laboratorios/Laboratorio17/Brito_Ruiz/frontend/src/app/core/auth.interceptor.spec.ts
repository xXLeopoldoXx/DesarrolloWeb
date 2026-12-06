import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

describe('authInterceptor + AuthService', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        // Ruta comodín vacía: el interceptor navega a /login tras un 401
        provideRouter([{ path: '**', children: [] }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => httpMock.verify());

  function iniciarSesion(roles: string[]): void {
    auth.login('admin', 'clave').subscribe();
    const login = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(login.request.headers.has('Authorization')).toBe(false); // el login nunca lleva token
    login.flush({ tokenType: 'Bearer', accessToken: 'token-de-prueba', expiresInSeconds: 1800 });

    const me = httpMock.expectOne(`${environment.apiUrl}/auth/me`);
    expect(me.request.headers.get('Authorization')).toBe('Bearer token-de-prueba');
    me.flush({ username: 'admin', roles });
  }

  it('después del login guarda el perfil y reconoce el rol ADMIN', () => {
    iniciarSesion(['ROLE_ADMIN', 'ROLE_USER']);

    expect(auth.autenticado()).toBe(true);
    expect(auth.esAdmin()).toBe(true);
    expect(auth.tieneRol('ROLE_USER')).toBe(true);
  });

  it('agrega el Bearer solo a las peticiones de nuestra API', () => {
    iniciarSesion(['ROLE_USER']);

    http.get(`${environment.apiUrl}/productos`).subscribe();
    http.get('https://otro-sitio.test/datos').subscribe();

    expect(httpMock.expectOne(`${environment.apiUrl}/productos`).request.headers.get('Authorization')).toBe(
      'Bearer token-de-prueba'
    );
    expect(httpMock.expectOne('https://otro-sitio.test/datos').request.headers.has('Authorization')).toBe(false);
  });

  it('un 401 de la API limpia la sesión (token vencido o manipulado)', () => {
    iniciarSesion(['ROLE_USER']);

    http.get(`${environment.apiUrl}/productos`).subscribe({ error: () => undefined });
    httpMock.expectOne(`${environment.apiUrl}/productos`).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(auth.autenticado()).toBe(false);
  });
});
