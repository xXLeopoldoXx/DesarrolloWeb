import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ResumenAdmin {
  totalProductos: number;
  productosStockBajo: number;
  totalMovimientos: number;
  estado: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/admin';

  obtenerResumen(): Observable<ResumenAdmin> {
    return this.http.get<ResumenAdmin>(`${this.apiUrl}/resumen`);
  }
}