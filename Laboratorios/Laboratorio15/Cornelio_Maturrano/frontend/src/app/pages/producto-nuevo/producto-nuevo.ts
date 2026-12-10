import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProductoService } from '../../core/producto';
import { obtenerMensajeError } from '../../core/http-error';

@Component({
  selector: 'app-producto-nuevo',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-nuevo.html',
  styleUrl: './producto-nuevo.scss'
})
export class ProductoNuevo {

  private fb = inject(FormBuilder);
  private servicio = inject(ProductoService);
  private router = inject(Router);

  error = signal('');
  guardando = signal(false);

  formulario = this.fb.nonNullable.group({
    nombre: ['', [
      Validators.required,
      Validators.maxLength(100)
    ]],
    categoria: ['', [
      Validators.required,
      Validators.maxLength(80)
    ]],
    precio: [0, [
      Validators.required,
      Validators.min(0.01)
    ]],
    stock: [0, [
      Validators.required,
      Validators.min(0),
      Validators.pattern(/^\d+$/)
    ]]
  });

  guardar(): void {

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.error.set('');
    this.guardando.set(true);

    this.servicio.crear(
      this.formulario.getRawValue()
    ).subscribe({
      next: () => {
        this.guardando.set(false);
        this.router.navigate(['/productos']);
      },
      error: error => {
        this.error.set(obtenerMensajeError(error));
        this.guardando.set(false);
      }
    });
  }
}