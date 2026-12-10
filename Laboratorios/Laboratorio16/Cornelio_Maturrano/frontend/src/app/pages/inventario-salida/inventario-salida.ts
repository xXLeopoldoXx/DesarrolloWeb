import {
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { ProductoService } from '../../core/producto';
import { Producto } from '../../models/modelos';
import { obtenerMensajeError } from '../../core/http-error';

@Component({
  selector: 'app-inventario-salida',
  imports: [FormsModule, RouterLink],
  templateUrl: './inventario-salida.html',
  styleUrl: './inventario-salida.scss'
})
export class InventarioSalida implements OnInit {

  private servicio = inject(ProductoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  producto = signal<Producto | null>(null);
  error = signal('');
  guardando = signal(false);

  id = 0;
  cantidad: number | null = 1;

  ngOnInit(): void {

    this.id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.servicio.buscarPorId(this.id).subscribe({
      next: datos => this.producto.set(datos),
      error: error => {
        this.error.set(obtenerMensajeError(error));
      }
    });
  }

  registrar(): void {

    const producto = this.producto();
    const cantidad = this.cantidad;

    if (!producto) {
      return;
    }

    if (
      cantidad === null ||
      !Number.isInteger(cantidad) ||
      cantidad <= 0
    ) {
      this.error.set(
        'Ingrese una cantidad entera mayor que cero.'
      );
      return;
    }

    if (cantidad > producto.stock) {
      this.error.set('Stock insuficiente.');
      return;
    }

    this.error.set('');
    this.guardando.set(true);

    this.servicio.registrarSalida(
      this.id,
      cantidad
    ).subscribe({
      next: () => {
        this.guardando.set(false);
        this.router.navigate(['/productos']);
      },
      error: error => {
        this.error.set(obtenerMensajeError(error));
        this.guardando.set(false);
      }
    });
  }
}