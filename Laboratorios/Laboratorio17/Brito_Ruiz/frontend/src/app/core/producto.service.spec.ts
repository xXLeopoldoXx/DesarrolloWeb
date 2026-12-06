import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ProductoService } from './producto.service';
import { Producto } from '../models/modelos';
import { environment } from '../../environments/environment';

describe('ProductoService / contrato HTTP', () => {
  let service: ProductoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      // El orden importa: primero provideHttpClient() y luego provideHttpClientTesting()
      providers: [ProductoService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ProductoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('consume GET de productos y entrega datos tipados', () => {
    const productos: Producto[] = [{ id: 1, nombre: 'Mouse', categoria: 'Tecnologia', precio: 90, stock: 5 }];

    service.listar().subscribe(data => {
      expect(data).toEqual(productos);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/productos`);
    expect(req.request.method).toBe('GET');
    req.flush(productos);
  });

  it('envía POST de salida con el parámetro cantidad', () => {
    service.registrarSalida(1, 2).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/inventario/1/salida?cantidad=2`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, nombre: 'Mouse', categoria: 'Tecnologia', precio: 90, stock: 3 });
  });

  it('consulta el rango de precio con min y max', () => {
    service.porRango(100, 1000).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/productos/precio?min=100&max=1000`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('crea un producto con POST y el cuerpo JSON', () => {
    const nuevo = { nombre: 'Lápiz', categoria: 'Utiles', precio: 1.5, stock: 10 };
    service.crear(nuevo).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/productos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nuevo);
    req.flush({ id: 9, ...nuevo });
  });
});
