import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Producto } from '../../models/producto';
import { ProductoService } from '../../services/producto';
import { InventarioService } from '../../services/inventario/inventario';

@Component({
  selector: 'app-salida-stock',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './salida-stock.html',
  styleUrl: './salida-stock.scss'
})
export class SalidaStock implements OnInit {

  private productoService = inject(ProductoService);
  private inventarioService = inject(InventarioService);

  productos = signal<Producto[]>([]);
  productoId = 0;
  cantidad = 1;

  cargando = signal(false);
  mensaje = signal('');
  error = signal('');

  ngOnInit(): void {
    this.productoService.obtenerTodos().subscribe({
      next: datos => this.productos.set(datos),
      error: () => this.error.set('No se pudieron cargar los productos.')
    });
  }

  registrarSalida(): void {
    this.mensaje.set('');
    this.error.set('');

    const producto = this.productos().find(
      p => p.id === Number(this.productoId)
    );

    if (!producto) {
      this.error.set('Selecciona un producto válido.');
      return;
    }

    if (!Number.isInteger(this.cantidad) || this.cantidad <= 0) {
      this.error.set('La cantidad debe ser un número entero mayor que cero.');
      return;
    }

    if (this.cantidad > producto.stock) {
      this.error.set('La cantidad supera el stock disponible.');
      return;
    }

    this.cargando.set(true);

    this.inventarioService.registrarAjuste({
      productoId: producto.id,
      tipo: 'SALIDA',
      cantidad: this.cantidad
    }).subscribe({
      next: () => {
        this.mensaje.set('Salida de stock registrada correctamente.');
        this.cargando.set(false);
        this.cantidad = 1;

        this.productoService.obtenerTodos().subscribe({
          next: datos => this.productos.set(datos)
        });
      },
      error: () => {
        this.error.set('No se pudo registrar la salida de stock.');
        this.cargando.set(false);
      }
    });
  }
}
