import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { mensajeHttp } from '../../core/http-error';
import { ProductoService } from '../../core/producto.service';

@Component({
  selector: 'app-producto-nuevo',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-nuevo.html',
  styleUrl: './producto-nuevo.scss'
})
export class ProductoNuevo {
  private readonly api = inject(ProductoService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly guardando = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    categoria: ['', [Validators.required, Validators.maxLength(80)]],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]]
  });

  /** Si el formulario es inválido NO sale ningún POST (prueba P06). */
  guardar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.guardando()) {
      return;
    }

    const datos = this.form.getRawValue();
    this.guardando.set(true);
    this.error.set('');

    this.api
      .crear({ nombre: datos.nombre.trim(), categoria: datos.categoria.trim(), precio: Number(datos.precio), stock: Number(datos.stock) })
      .subscribe({
        next: () => void this.router.navigateByUrl('/productos'),
        error: e => {
          this.error.set(mensajeHttp(e));
          this.guardando.set(false);
        }
      });
  }
}
