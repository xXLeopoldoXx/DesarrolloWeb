import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API } from './api';
import { IntegracionService } from './integracion.service';

describe('IntegracionService', () => {
  let servicio: IntegracionService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(IntegracionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta el estado por GET con tiempo máximo de espera', () => {
    const estado = { estado: 'OPERATIVO', servicio: 'Tienda UTP API', fecha: '2026-10-01' };
    servicio.estado().subscribe(dato => expect(dato).toEqual(estado));
    const solicitud = http.expectOne({ method: 'GET', url: API + '/diagnostico/estado' });
    expect(solicitud.request.timeout).toBe(7000);
    solicitud.flush(estado);
  });

  it('envía monto numérico y fecha ISO por POST', () => {
    const datos = { nombre: 'Prueba', monto: 125.50, fecha: '2026-10-01', correo: 'muestra@example.test' };
    const respuesta = { ...datos, mensaje: 'Datos recibidos y validados' };
    servicio.validar(datos).subscribe(dato => expect(dato).toEqual(respuesta));
    const solicitud = http.expectOne({ method: 'POST', url: API + '/diagnostico/validar' });
    expect(solicitud.request.body).toEqual(datos);
    expect(solicitud.request.timeout).toBe(7000);
    solicitud.flush(respuesta);
  });

  it('entrega al componente el código del error 400', () => {
    const datos = { nombre: 'A', monto: 25, fecha: '2026-10-01' };
    const error = { codigo: 'VALIDACION', mensaje: 'nombre: Ingresa al menos 3 caracteres.', fecha: '2026-10-01T12:00:00' };
    servicio.validar(datos).subscribe({
      next: () => expect.fail('El servicio debía informar el error HTTP'),
      error: respuesta => {
        expect(respuesta.status).toBe(400);
        expect(respuesta.error).toEqual(error);
      },
    });
    http.expectOne(API + '/diagnostico/validar').flush(error, { status: 400, statusText: 'Bad Request' });
  });
});
