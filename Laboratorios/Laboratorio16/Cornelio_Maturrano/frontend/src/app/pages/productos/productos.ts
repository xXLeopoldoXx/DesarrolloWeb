import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProductoService } from '../../core/producto';
import { AuthService } from '../../core/auth';
import { Producto } from '../../models/modelos';
import { obtenerMensajeError } from '../../core/http-error';

@Component({
  selector: 'app-productos',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './productos.html',
  styleUrl: './productos.scss'
})
export class Productos implements OnInit {

  private servicio = inject(ProductoService);
  auth = inject(AuthService);
  private router = inject(Router);

  productos = signal<Producto[]>([]);
  error = signal('');
  cargando = signal(false);

  min: number | null = null;
  max: number | null = null;

  ngOnInit(): void {
    this.listar();
  }

  listar(): void {

    this.error.set('');
    this.cargando.set(true);

    this.servicio.listar().subscribe({
      next: datos => {
        this.productos.set(datos);
        this.cargando.set(false);
      },
      error: error => {
        this.error.set(obtenerMensajeError(error));
        this.cargando.set(false);
      }
    });
  }

  filtrar(): void {

    if (
      this.min === null ||
      this.max === null ||
      this.min < 0 ||
      this.max < this.min
    ) {
      this.error.set('Ingrese un rango de precios válido.');
      return;
    }

    this.error.set('');
    this.cargando.set(true);

    this.servicio.buscarPorRango(this.min, this.max)
      .subscribe({
        next: datos => {
          this.productos.set(datos);
          this.cargando.set(false);
        },
        error: error => {
          this.error.set(obtenerMensajeError(error));
          this.cargando.set(false);
        }
      });
  }

  limpiar(): void {
    this.min = null;
    this.max = null;
    this.listar();
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
