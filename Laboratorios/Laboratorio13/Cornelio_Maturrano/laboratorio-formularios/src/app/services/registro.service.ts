import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DireccionRequest {
  departamento: string;
  provincia: string;
  direccion: string;
}

export interface RegistroRequest {
  nombre: string;
  dni: string;
  correo: string;
  edad: number | null;
  telefono: string;
  password: string;
  confirmarPassword: string;
  aceptaTerminos: boolean;
  habilidades: string[];
  direcciones: DireccionRequest[];
}

export interface RegistroResponse {
  exito: boolean;
  mensaje: string;
  nombre: string;
}

@Injectable({
  providedIn: 'root'
})
export class RegistroService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/registros';

  registrar(datos: RegistroRequest): Observable<RegistroResponse> {
    return this.http.post<RegistroResponse>(
      this.apiUrl,
      datos
    );
  }
}