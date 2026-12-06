import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, retry } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  EstadoIntegracion,
  RespuestaIntegracion,
  SolicitudIntegracion
} from '../models/integracion.model';

@Injectable({ providedIn: 'root' })
export class IntegracionService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/diagnostico`;

  // Reto avanzado: un reintento limitado SOLO en el GET (idempotente).
  // El POST nunca se reintenta automaticamente: podria duplicar la operacion.
  estado(): Observable<EstadoIntegracion> {
    return this.http
      .get<EstadoIntegracion>(`${this.url}/estado`)
      .pipe(retry({ count: 1, delay: 400 }));
  }

  validar(datos: SolicitudIntegracion): Observable<RespuestaIntegracion> {
    return this.http.post<RespuestaIntegracion>(`${this.url}/validar`, datos);
  }
}
