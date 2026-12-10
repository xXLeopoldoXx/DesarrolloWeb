import { TestBed } from '@angular/core/testing';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { IntegracionService } from './integracion.service';
import { environment } from '../../environments/environment';

describe('IntegracionService', () => {

  let service: IntegracionService;
  let http: HttpTestingController;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        IntegracionService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(IntegracionService);
    http = TestBed.inject(HttpTestingController);

  });

  afterEach(() => {
    http.verify();
  });

  it('debe consultar el estado mediante GET', () => {

    service.estado().subscribe(respuesta => {

      expect(respuesta.estado).toBe('OPERATIVO');
      expect(respuesta.servicio).toBe('Tienda UTP API');

    });

    const req = http.expectOne(
      `${environment.apiUrl}/diagnostico/estado`
    );

    expect(req.request.method).toBe('GET');

    req.flush({
      estado: 'OPERATIVO',
      servicio: 'Tienda UTP API',
      fecha: '2026-10-01'
    });

  });

  it('debe enviar datos mediante POST', () => {

    const datos = {
      nombre: 'Producto de prueba',
      monto: 125.50,
      fecha: '2026-10-01'
    };

    service.validar(datos).subscribe(respuesta => {

      expect(respuesta.nombre).toBe(datos.nombre);
      expect(respuesta.monto).toBe(datos.monto);
      expect(respuesta.fecha).toBe(datos.fecha);

    });

    const req = http.expectOne(
      `${environment.apiUrl}/diagnostico/validar`
    );

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);

    req.flush({
      mensaje: 'Datos recibidos y validados',
      ...datos
    });

  });

  it('debe identificar un error de validacion 400', () => {

    service.validar({
      nombre: 'A',
      monto: -10,
      fecha: '2026-10-01'
    }).subscribe({

      next: () => {
        throw new Error('Se esperaba un error HTTP 400');
      },

      error: error => {

        expect(error.status).toBe(400);
        expect(error.error.codigo).toBe('VALIDACION');

      }

    });

    const req = http.expectOne(
      `${environment.apiUrl}/diagnostico/validar`
    );

    req.flush(
      {
        codigo: 'VALIDACION',
        mensaje: 'Datos incorrectos'
      },
      {
        status: 400,
        statusText: 'Bad Request'
      }
    );

  });

});