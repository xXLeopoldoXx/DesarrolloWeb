import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import { Perfil, TokenResponse } from '../models/modelos';

/**
 * El token vive solo en memoria (señal): no se guarda en localStorage.
 * Si se recarga el navegador, la sesión visual desaparece (comportamiento esperado, P15).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(null);
  private readonly _perfil = signal<Perfil | null>(null);

  readonly perfil = this._perfil.asReadonly();
  readonly autenticado = computed(() => this._token() !== null && this._perfil() !== null);

  token(): string | null {
    return this._token();
  }

  tieneRol(rol: string): boolean {
    return this._perfil()?.roles.includes(rol) ?? false;
  }

  async iniciarSesion(username: string, password: string): Promise<void> {
    const respuesta = await firstValueFrom(
      this.http.post<TokenResponse>(`${environment.apiUrl}/auth/login`, { username, password })
    );
    this._token.set(respuesta.accessToken);
    try {
      const perfil = await firstValueFrom(this.http.get<Perfil>(`${environment.apiUrl}/auth/me`));
      this._perfil.set(perfil);
    } catch (e) {
      this.limpiar();
      throw e;
    }
  }

  cerrarSesion(): void {
    this.limpiar();
    void this.router.navigateByUrl('/login');
  }

  limpiar(): void {
    this._token.set(null);
    this._perfil.set(null);
  }
}
