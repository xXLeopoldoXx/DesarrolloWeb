import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, retry, timeout, timer } from 'rxjs';

import { environment } from '../../environments/environment';
import { EstadoIntegracion, RespuestaIntegracion, SolicitudIntegracion } from '../models/integracion.model';

/** Tiempo máximo de espera de una consulta GET de diagnóstico. */
export const TIEMPO_MAXIMO_MS = 5000;

@Injectable({ providedIn: 'root' })
export class IntegracionService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/diagnostico`;

  /**
   * GET idempotente: se permite timeout y hasta 2 reintentos SOLO ante error de red (status 0).
   * Reto avanzado: un 401/403/404 no se reintenta porque volvería a fallar igual.
   */
  estado(): Observable<EstadoIntegracion> {
    return this.http.get<EstadoIntegracion>(`${this.url}/estado`).pipe(
      timeout(TIEMPO_MAXIMO_MS),
      retry({
        count: 2,
        delay: (error: { status?: number }) => {
          if (error?.status === 0) return timer(500);
          throw error;
        }
      })
    );
  }

  /** POST: NUNCA se reintenta automáticamente (podría duplicar una operación ya procesada). */
  validar(datos: SolicitudIntegracion): Observable<RespuestaIntegracion> {
    return this.http.post<RespuestaIntegracion>(`${this.url}/validar`, datos);
  }
}
