import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AjusteInventario {
  productoId: number;
  tipo: 'ENTRADA' | 'SALIDA';
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class InventarioService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/inventario';

  registrarAjuste(datos: AjusteInventario): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/ajustes`,
      datos
    );
  }
}
