import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  LoginRequest,
  TokenResponse,
  Usuario
} from '../models/modelos';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private token = signal<string | null>(null);
  private usuario = signal<Usuario | null>(null);
  private expiresAt = 0;

  login(datos: LoginRequest) {
    return this.http.post<TokenResponse>(
      `${this.apiUrl}/auth/login`,
      datos
    ).pipe(
      tap(respuesta => {
        this.token.set(respuesta.accessToken);
        this.expiresAt =
          Date.now() + respuesta.expiresInSeconds * 1000;
      })
    );
  }

  cargarUsuario() {
    return this.http.get<Usuario>(
      `${this.apiUrl}/auth/me`
    ).pipe(
      tap(usuario => this.usuario.set(usuario))
    );
  }

  getToken(): string | null {
    return this.estaAutenticado() ? this.token() : null;
  }

  getUsuario(): Usuario | null {
    return this.usuario();
  }

  estaAutenticado(): boolean {
    return !!this.token() && Date.now() < this.expiresAt;
  }

  esAdmin(): boolean {
    return this.estaAutenticado() &&
      (this.usuario()?.roles ?? []).some(
        rol => rol === 'ADMIN' || rol === 'ROLE_ADMIN'
      );
  }

  logout(): void {
    this.token.set(null);
    this.usuario.set(null);
    this.expiresAt = 0;
  }
}