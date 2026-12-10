import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { AuthService } from './auth';
import { environment } from '../../environments/environment';

describe('AuthService - Seguridad JWT', () => {

  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);

  });

  afterEach(() => {
    http.verify();
  });

  function iniciarSesion(rol: string): void {

    auth.login({
      username: 'prueba',
      password: 'prueba'
    }).subscribe();

    http.expectOne(
      `${environment.apiUrl}/auth/login`
    ).flush({
      accessToken: 'token-de-prueba',
      tokenType: 'Bearer',
      expiresInSeconds: 1800
    });

    auth.cargarUsuario().subscribe();

    http.expectOne(
      `${environment.apiUrl}/auth/me`
    ).flush({
      username: 'prueba',
      roles: [rol]
    });

  }

  it('debe iniciar sin autenticación', () => {

    expect(auth.estaAutenticado()).toBe(false);

  });

  it('debe reconocer al administrador', () => {

    iniciarSesion('ROLE_ADMIN');

    expect(auth.estaAutenticado()).toBe(true);
    expect(auth.esAdmin()).toBe(true);

  });

  it('debe restringir el rol USER', () => {

    iniciarSesion('ROLE_USER');

    expect(auth.estaAutenticado()).toBe(true);
    expect(auth.esAdmin()).toBe(false);

  });

  it('debe eliminar el token al cerrar sesión', () => {

    iniciarSesion('ROLE_ADMIN');

    auth.logout();

    expect(auth.getToken()).toBeNull();
    expect(auth.estaAutenticado()).toBe(false);

  });

});