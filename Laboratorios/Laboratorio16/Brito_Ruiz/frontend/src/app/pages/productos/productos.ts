import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { mensajeHttp } from '../../core/http-error';
import { ProductoService } from '../../core/producto.service';
import { Producto } from '../../models/modelos';

/** El mínimo no puede superar al máximo (también lo valida el backend). */
function rangoValido(grupo: AbstractControl): ValidationErrors | null {
  const { min, max } = grupo.value as { min: number | null; max: number | null };
  return min !== null && max !== null && min > max ? { rango: true } : null;
}

@Component({
  selector: 'app-productos',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './productos.html',
  styleUrl: './productos.scss'
})
export class Productos {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ProductoService);
  private readonly fb = inject(FormBuilder);

  readonly productos = signal<Producto[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly filtrado = signal(false);

  readonly filtro = this.fb.group(
    {
      min: this.fb.control<number | null>(100, [Validators.required, Validators.min(0)]),
      max: this.fb.control<number | null>(1000, [Validators.required, Validators.min(0)])
    },
    { validators: rangoValido }
  );

  constructor() {
    this.cargar();
  }

  cargar(): void {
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

  filtrar(): void {
    this.filtro.markAllAsTouched();
    const { min, max } = this.filtro.getRawValue();
    if (this.filtro.invalid || min === null || max === null) {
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
