import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { SummaryPanel } from './features/summary-panel/summary-panel';
import { AppFooter } from './shared/app-footer/app-footer';
import { AppHeader } from './shared/app-header/app-header';

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AppHeader, AppFooter, SummaryPanel, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly titulo = 'Catálogo de productos';
  protected readonly mostrarStock = signal(true);

  protected readonly productos: Producto[] = [
    { id: 1, nombre: 'Laptop Lenovo', precio: 3200, stock: 5 },
    { id: 2, nombre: 'Mouse inalámbrico', precio: 85, stock: 0 },
    { id: 3, nombre: 'Teclado mecánico', precio: 320, stock: 12 },
    { id: 4, nombre: 'Monitor 24 pulgadas', precio: 750, stock: 0 },
    { id: 5, nombre: 'Audífonos Bluetooth', precio: 180, stock: 7 }
  ];

  // Enlace bidireccional con NgModel para el buscador.
  protected busqueda = '';

  protected get productosFiltrados(): Producto[] {
    const termino = this.busqueda.trim().toLowerCase();
    return this.productos.filter(producto =>
      producto.nombre.toLowerCase().includes(termino)
    );
  }

  // Métricas del panel.
  protected get totalProductos(): number {
    return this.productos.length;
  }

  protected get totalSinStock(): number {
    return this.productos.filter(producto => producto.stock === 0).length;
  }

  protected alternarStock(): void {
    this.mostrarStock.update(valor => !valor);
  }
}
