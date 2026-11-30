import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';

import { Producto } from '../../models/producto';
import { ProductoService } from '../../services/producto';

@Component({
  selector: 'app-producto-detalle',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './producto-detalle.html',
  styleUrl: './producto-detalle.scss'
})
export class ProductoDetalle implements OnInit {

  private route = inject(ActivatedRoute);
  private productoService = inject(ProductoService);

  producto = signal<Producto | null>(null);
  cargando = signal(true);
  error = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.error.set('El identificador del producto no es válido.');
      this.cargando.set(false);
      return;
    }

    this.productoService.obtenerPorId(id).subscribe({
      next: datos => {
        this.producto.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo encontrar el producto solicitado.');
        this.cargando.set(false);
      }
    });
  }
}
