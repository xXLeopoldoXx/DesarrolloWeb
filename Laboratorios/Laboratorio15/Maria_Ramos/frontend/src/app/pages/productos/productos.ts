import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ProductoCard } from '../../components/producto-card/producto-card';
import { Producto } from '../../models/producto';
import { ProductoService } from '../../services/producto';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [ProductoCard, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.scss'
})
export class Productos implements OnInit {

  private productoService = inject(ProductoService);
  private router = inject(Router);

  productos = signal<Producto[]>([]);
  favoritos = signal(0);
  cargando = signal(false);
  error = signal('');

  minPrecio = 0;
  maxPrecio = 10000;
  filtroAplicado = signal(false);

  ngOnInit(): void {
    this.obtenerProductos();
  }

  obtenerProductos(): void {
    this.cargando.set(true);
    this.error.set('');
    this.filtroAplicado.set(false);

    this.productoService.obtenerTodos().subscribe({
      next: datos => {
        this.productos.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los productos.');
        this.cargando.set(false);
      }
    });
  }

  filtrarPorPrecio(): void {
    if (
      this.minPrecio < 0 ||
      this.maxPrecio < 0 ||
      this.minPrecio > this.maxPrecio
    ) {
      this.error.set('Ingresa un rango de precios válido.');
      return;
    }

    this.cargando.set(true);
    this.error.set('');

    this.productoService
      .buscarPorPrecio(this.minPrecio, this.maxPrecio)
      .subscribe({
        next: datos => {
          this.productos.set(datos);
          this.filtroAplicado.set(true);
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudo aplicar el filtro de precios.');
          this.cargando.set(false);
        }
      });
  }

  limpiarFiltro(): void {
    this.minPrecio = 0;
    this.maxPrecio = 10000;
    this.obtenerProductos();
  }

  irDetalle(id: number): void {
    this.router.navigate(['/productos', id]);
  }

  registrarFavorito(id: number): void {
    console.log('Producto agregado a favoritos:', id);
    this.favoritos.update(total => total + 1);
  }
}

