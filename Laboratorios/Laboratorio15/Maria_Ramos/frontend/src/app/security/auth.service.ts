import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  tokenType: string;
  accessToken: string;
  expiresInSeconds: number;
}

export interface UsuarioActual {
  username: string;
  roles: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/auth';

  usuarioActual = signal<UsuarioActual | null>(null);

  iniciarSesion(datos: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      datos
    ).pipe(
      tap(respuesta => {
        localStorage.setItem('accessToken', respuesta.accessToken);
      })
    );
  }

  obtenerToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  obtenerUsuario(): Observable<UsuarioActual> {
    return this.http.get<UsuarioActual>(`${this.apiUrl}/me`).pipe(
      tap(usuario => this.usuarioActual.set(usuario))
    );
  }

  cerrarSesion(): void {
    localStorage.removeItem('accessToken');
    this.usuarioActual.set(null);
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken();
  }

  tieneRol(rol: string): boolean {
    return this.usuarioActual()?.roles.includes(rol) ?? false;
  }
}