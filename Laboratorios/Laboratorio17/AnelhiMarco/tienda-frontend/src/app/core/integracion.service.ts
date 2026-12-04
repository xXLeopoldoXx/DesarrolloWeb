import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API } from './api';
import {
  EstadoIntegracion,
  RespuestaIntegracion,
  SolicitudIntegracion,
} from '../models/integracion.model';

@Injectable({ providedIn: 'root' })
export class IntegracionService {
  private readonly http = inject(HttpClient);
  private readonly url = API + '/diagnostico';
  private readonly timeout = 7000;

  estado() {
    return this.http.get<EstadoIntegracion>(this.url + '/estado', { timeout: this.timeout });
  }

  validar(datos: SolicitudIntegracion) {
    return this.http.post<RespuestaIntegracion>(this.url + '/validar', datos, { timeout: this.timeout });
  }
}
