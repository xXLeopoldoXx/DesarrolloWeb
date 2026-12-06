import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';

import { mensajeHttp } from '../../core/http-error';
import { ProductoService } from '../../core/producto.service';
import { ResumenAdmin } from '../../models/modelos';

@Component({
  selector: 'app-admin-resumen',
  imports: [CurrencyPipe],
  templateUrl: './admin-resumen.html',
  styleUrl: './admin-resumen.scss'
})
export class AdminResumen implements OnInit {
  private readonly api = inject(ProductoService);

  protected readonly resumen = signal<ResumenAdmin | null>(null);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.api.resumen().subscribe({
      next: datos => this.resumen.set(datos),
      error: e => this.error.set(mensajeHttp(e))
    });
  }
}
