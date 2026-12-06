import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Producto, ProductoNuevo, ResumenAdmin } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.api}/productos`);
  }

  porRango(min: number, max: number): Observable<Producto[]> {
    const params = new HttpParams().set('min', min).set('max', max);
    return this.http.get<Producto[]>(`${this.api}/productos/rango`, { params });
  }

  crear(producto: ProductoNuevo): Observable<Producto> {
    return this.http.post<Producto>(`${this.api}/productos`, producto);
  }

  registrarSalida(id: number, cantidad: number): Observable<Producto> {
    return this.http.post<Producto>(`${this.api}/inventario/${id}/salida?cantidad=${cantidad}`, null);
  }

  resumen(): Observable<ResumenAdmin> {
    return this.http.get<ResumenAdmin>(`${this.api}/admin/resumen`);
  }
}
