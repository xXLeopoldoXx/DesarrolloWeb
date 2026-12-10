import {
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ProductoService } from '../../core/producto';
import { obtenerMensajeError } from '../../core/http-error';

@Component({
  selector: 'app-admin-resumen',
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-resumen.html',
  styleUrl: './admin-resumen.scss'
})
export class AdminResumen implements OnInit {

  private servicio = inject(ProductoService);

  resumen = signal<Record<string, unknown>>({});
  error = signal('');
  cargando = signal(true);

  ngOnInit(): void {

    this.servicio.obtenerResumen().subscribe({
      next: datos => {
        this.resumen.set(datos);
        this.cargando.set(false);
      },
      error: error => {
        this.error.set(obtenerMensajeError(error));
        this.cargando.set(false);
      }
    });
  }
}