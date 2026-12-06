import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { IntegracionService } from './integracion.service';
import { environment } from '../../environments/environment';

describe('IntegracionService', () => {
  let service: IntegracionService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IntegracionService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(IntegracionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('solicita el estado por GET', () => {
    service.estado().subscribe(r => {
      expect(r.estado).toBe('OPERATIVO');
    });
    const req = http.expectOne(`${environment.apiUrl}/diagnostico/estado`);
    expect(req.request.method).toBe('GET');
    req.flush({ estado: 'OPERATIVO', servicio: 'Tienda UTP API', fecha: '2026-10-01' });
  });

  it('envía el POST de validación con los tres campos JSON y sin comillas en el monto', () => {
    service.validar({ nombre: 'Prueba integral', monto: 125.5, fecha: '2026-10-01' }).subscribe();
    const req = http.expectOne(`${environment.apiUrl}/diagnostico/validar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nombre: 'Prueba integral', monto: 125.5, fecha: '2026-10-01' });
    expect(typeof req.request.body.monto).toBe('number');
    req.flush({ mensaje: 'ok', nombre: 'Prueba integral', monto: 125.5, fecha: '2026-10-01' });
  });
});
