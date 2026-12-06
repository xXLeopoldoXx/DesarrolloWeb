import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('solicita el estado por GET', () => {
    service.estado().subscribe(r => {
      expect(r.estado).toBe('OPERATIVO');
    });

    const req = http.expectOne(`${environment.apiUrl}/diagnostico/estado`);
    expect(req.request.method).toBe('GET');
    req.flush({ estado: 'OPERATIVO', servicio: 'Tienda UTP API', fecha: '2026-10-01' });
  });

  it('envía el POST de validación con la fecha como texto ISO', () => {
    service.validar({ nombre: 'Prueba integral', monto: 125.5, fecha: '2026-10-01' }).subscribe(r => {
      expect(r.fecha).toBe('2026-10-01');
    });

    const req = http.expectOne(`${environment.apiUrl}/diagnostico/validar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nombre: 'Prueba integral', monto: 125.5, fecha: '2026-10-01' });
    expect(typeof req.request.body.monto).toBe('number'); // el número viaja sin comillas
    req.flush({ mensaje: 'Datos recibidos y validados', nombre: 'Prueba integral', monto: 125.5, fecha: '2026-10-01' });
  });

  it('reintenta el GET ante un error de red (status 0) y luego responde', () => {
    vi.useFakeTimers();
    let resultado = '';
    service.estado().subscribe(r => (resultado = r.estado));

    http.expectOne(`${environment.apiUrl}/diagnostico/estado`).error(new ProgressEvent('error'), { status: 0 });
    vi.advanceTimersByTime(500);
    http
      .expectOne(`${environment.apiUrl}/diagnostico/estado`)
      .flush({ estado: 'OPERATIVO', servicio: 'Tienda UTP API', fecha: '2026-10-01' });

    expect(resultado).toBe('OPERATIVO');
  });

  it('no reintenta un 401 (volvería a fallar igual)', () => {
    let status = 0;
    service.estado().subscribe({ error: e => (status = e.status) });

    http.expectOne(`${environment.apiUrl}/diagnostico/estado`).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);
  });

  it('no reintenta nunca el POST', () => {
    let status = -1;
    service.validar({ nombre: 'Prueba', monto: 1, fecha: '2026-10-01' }).subscribe({ error: e => (status = e.status) });

    http.expectOne(`${environment.apiUrl}/diagnostico/validar`).error(new ProgressEvent('error'), { status: 0 });

    expect(status).toBe(0); // un solo intento; http.verify() confirma que no hubo otro
  });
});
