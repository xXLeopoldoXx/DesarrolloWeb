import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ProductoService } from '../../services/producto';

@Component({
  selector: 'app-crear-producto',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './crear-producto.html',
  styleUrl: './crear-producto.scss'
})
export class CrearProducto {

  private productoService = inject(ProductoService);

  nombre = '';
  categoria = '';
  precio = 0;
  stock = 0;

  cargando = signal(false);
  mensaje = signal('');
  error = signal('');

  registrarProducto(): void {
    this.mensaje.set('');
    this.error.set('');

    if (!this.nombre.trim() || !this.categoria.trim()) {
      this.error.set('Completa el nombre y la categoría.');
      return;
    }

    if (!Number.isFinite(this.precio) || this.precio <= 0) {
      this.error.set('El precio debe ser mayor que cero.');
      return;
    }

    if (!Number.isInteger(this.stock) || this.stock < 0) {
      this.error.set('El stock debe ser un número entero igual o mayor que cero.');
      return;
    }

    this.cargando.set(true);

    this.productoService.crearProducto({
      nombre: this.nombre.trim(),
      categoria: this.categoria.trim(),
      precio: this.precio,
      stock: this.stock
    }).subscribe({
      next: () => {
        this.mensaje.set('Producto registrado correctamente.');
        this.nombre = '';
        this.categoria = '';
        this.precio = 0;
        this.stock = 0;
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo registrar el producto. Verifica los datos.');
        this.cargando.set(false);
      }
    });
  }
}
