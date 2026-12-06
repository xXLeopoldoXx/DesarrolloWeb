import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { mensajeHttp } from '../../core/http-error';
import { ProductoService } from '../../core/producto.service';

@Component({
  selector: 'app-producto-nuevo',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-nuevo.html'
})
export class ProductoNuevoPage {
  private readonly api = inject(ProductoService);
  private readonly fb = inject(FormBuilder);

  protected readonly procesando = signal(false);
  protected readonly error = signal('');
  protected readonly exito = signal('');

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(120)]],
    categoria: ['', [Validators.required, Validators.maxLength(60)]],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]]
  });

  protected guardar(): void {
    this.exito.set('');
    this.error.set('');
    this.form.markAllAsTouched();
    // Validacion visible y SIN request cuando el formulario es invalido (P06 / E4).
    if (this.form.invalid || this.procesando()) {
      return;
    }

    const datos = this.form.getRawValue();
    this.procesando.set(true);
    this.api.crear({ ...datos, nombre: datos.nombre.trim(), categoria: datos.categoria.trim() }).subscribe({
      next: p => {
        this.exito.set(`Producto «${p.nombre}» creado con ID ${p.id}.`);
        this.form.reset({ nombre: '', categoria: '', precio: 0, stock: 0 });
        this.procesando.set(false);
      },
      error: e => {
        this.error.set(mensajeHttp(e));
        this.procesando.set(false);
      }
    });
  }
}
