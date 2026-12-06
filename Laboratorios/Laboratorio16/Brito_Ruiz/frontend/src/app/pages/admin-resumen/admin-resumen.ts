import { Component, inject, signal } from '@angular/core';

import { mensajeHttp } from '../../core/http-error';
import { ProductoService } from '../../core/producto.service';
import { ResumenAdmin } from '../../models/modelos';

@Component({
  selector: 'app-admin-resumen',
  templateUrl: './admin-resumen.html',
  styleUrl: './admin-resumen.scss'
})
export class AdminResumen {
  private readonly api = inject(ProductoService);

  readonly resumen = signal<ResumenAdmin | null>(null);
  readonly error = signal('');

  constructor() {
    this.api.resumen().subscribe({
      next: datos => this.resumen.set(datos),
      error: e => this.error.set(mensajeHttp(e))
    });
  }
}
