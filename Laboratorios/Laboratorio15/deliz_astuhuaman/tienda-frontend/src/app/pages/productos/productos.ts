import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { mensajeHttp } from '../../core/http-error';
import { ProductoService } from '../../core/producto.service';
import { Producto } from '../../models/modelos';

@Component({
  selector: 'app-productos',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './productos.html',
  styleUrl: './productos.scss'
})
export class Productos implements OnInit {
  private readonly api = inject(ProductoService);
  private readonly fb = inject(FormBuilder);
  protected readonly auth = inject(AuthService);

  protected readonly productos = signal<Producto[]>([]);
  protected readonly cargando = signal(false);
  protected readonly error = signal('');
  protected readonly filtrado = signal(false);

  protected readonly filtro = this.fb.nonNullable.group({
    min: [0, [Validators.required, Validators.min(0)]],
    max: [1000, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.filtrado.set(false);
    this.api.listar().subscribe({
      next: datos => {
        this.productos.set(datos);
        this.cargando.set(false);
      },
      error: e => {
        this.error.set(mensajeHttp(e));
        this.cargando.set(false);
      }
    });
  }

  protected filtrar(): void {
    this.filtro.markAllAsTouched();
    const { min, max } = this.filtro.getRawValue();
    if (this.filtro.invalid || min > max) {
      this.error.set('Indique un rango válido (el mínimo no puede superar al máximo).');
      return;
    }
    this.cargando.set(true);
    this.error.set('');
    this.api.porRango(min, max).subscribe({
      next: datos => {
        this.productos.set(datos);
        this.filtrado.set(true);
        this.cargando.set(false);
      },
      error: e => {
        this.error.set(mensajeHttp(e));
        this.cargando.set(false);
      }
    });
  }
}
