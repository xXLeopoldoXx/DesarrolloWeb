import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { environment } from '../../environments/environment';
import { Producto } from '../models/modelos';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  listar() {
    return this.http.get<Producto[]>(
      `${this.apiUrl}/productos`
    );
  }

  buscarPorId(id: number) {
    return this.http.get<Producto>(
      `${this.apiUrl}/productos/${id}`
    );
  }

  buscarPorRango(min: number, max: number) {

    const params = new HttpParams()
      .set('min', min)
      .set('max', max);

    return this.http.get<Producto[]>(
      `${this.apiUrl}/productos/rango`,
      { params }
    );
  }

  crear(producto: Producto) {
    return this.http.post<Producto>(
      `${this.apiUrl}/productos`,
      producto
    );
  }

  registrarSalida(id: number, cantidad: number) {

    const params = new HttpParams()
      .set('cantidad', cantidad);

    return this.http.post<unknown>(
      `${this.apiUrl}/inventario/${id}/salida`,
      null,
      { params }
    );
  }

  obtenerResumen() {
    return this.http.get<Record<string, unknown>>(
      `${this.apiUrl}/admin/resumen`
    );
  }
}