import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, switchMap, tap, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { Perfil, TokenResponse } from '../models/modelos';

/**
 * Sesión de la Tienda UTP.
 * El token se guarda SOLO en memoria (un signal): al recargar la página la sesión desaparece,
 * que es el comportamiento esperado de la prueba P15 y evita dejar el JWT en el almacenamiento del navegador.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(null);
  readonly perfil = signal<Perfil | null>(null);

  readonly autenticado = computed(() => this._token() !== null && this.perfil() !== null);
  readonly esAdmin = computed(() => this.perfil()?.roles.includes('ROLE_ADMIN') ?? false);

  token(): string | null {
    return this._token();
  }

  tieneRol(rol: string): boolean {
    return this.perfil()?.roles.includes(rol) ?? false;
  }

  /** POST /api/auth/login y luego GET /api/auth/me para cargar el usuario y sus roles. */
  login(username: string, password: string): Observable<Perfil> {
    return this.http.post<TokenResponse>(`${environment.apiUrl}/auth/login`, { username, password }).pipe(
      tap(respuesta => this._token.set(respuesta.accessToken)),
      switchMap(() => this.http.get<Perfil>(`${environment.apiUrl}/auth/me`)),
      tap(perfil => this.perfil.set(perfil)),
      catchError(error => {
        this.limpiar();
        return throwError(() => error);
      })
    );
  }

  cerrarSesion(): void {
    this.limpiar();
    void this.router.navigateByUrl('/login');
  }

  limpiar(): void {
    this._token.set(null);
    this.perfil.set(null);
  }
}
