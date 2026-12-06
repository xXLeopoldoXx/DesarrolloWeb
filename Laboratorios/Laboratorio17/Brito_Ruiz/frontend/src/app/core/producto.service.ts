import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { NuevoProducto, Producto, ResumenAdmin } from '../models/modelos';

/** Contrato REST de la Tienda UTP (Semana 15). */
@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  /** GET /api/productos (USER / ADMIN) */
  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.api}/productos`);
  }

  /** GET /api/productos/precio?min=…&max=… — consulta JPQL por rango (USER / ADMIN) */
  porRango(min: number, max: number): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.api}/productos/precio`, { params: { min, max } });
  }

  /** POST /api/productos (ADMIN) */
  crear(producto: NuevoProducto): Observable<Producto> {
    return this.http.post<Producto>(`${this.api}/productos`, producto);
  }

  /** POST /api/inventario/{id}/salida?cantidad=N — descuento transaccional (ADMIN) */
  registrarSalida(id: number, cantidad: number): Observable<Producto> {
    return this.http.post<Producto>(`${this.api}/inventario/${id}/salida`, null, { params: { cantidad } });
  }

  /** GET /api/admin/resumen (ADMIN) */
  resumen(): Observable<ResumenAdmin> {
    return this.http.get<ResumenAdmin>(`${this.api}/admin/resumen`);
  }
}
