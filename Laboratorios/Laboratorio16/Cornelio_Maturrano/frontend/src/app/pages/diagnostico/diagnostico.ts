import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { IntegracionService } from '../../core/integracion.service';

import {
  EstadoIntegracion,
  RespuestaIntegracion
} from '../../models/integracion.model';

@Component({
  selector: 'app-diagnostico',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './diagnostico.html',
  styleUrl: './diagnostico.scss'
})
export class Diagnostico implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly servicio = inject(IntegracionService);

  readonly estado = signal<EstadoIntegracion | null>(null);
  readonly respuesta = signal<RespuestaIntegracion | null>(null);
  readonly error = signal('');
  readonly cargando = signal(false);

  readonly hoy = this.fechaActual();

  readonly formulario = this.fb.nonNullable.group({
    nombre: ['', [
      Validators.required,
      Validators.minLength(3)
    ]],
    monto: [0, [
      Validators.required,
      Validators.min(0.01)
    ]],
    fecha: [this.hoy, Validators.required]
  });

  ngOnInit(): void {
    this.consultarEstado();
  }

  consultarEstado(): void {

    this.error.set('');
    this.estado.set(null);
    this.cargando.set(true);

    this.servicio.estado()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: datos => this.estado.set(datos),
        error: e => this.manejarError(e)
      });
  }

  enviar(): void {

    this.error.set('');
    this.respuesta.set(null);

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue();

    if (datos.fecha > this.hoy) {
      this.error.set('La fecha no puede ser futura.');
      return;
    }

    this.cargando.set(true);

    this.servicio.validar(datos)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: datos => this.respuesta.set(datos),
        error: e => this.manejarError(e)
      });
  }

  limpiar(): void {

    this.formulario.reset({
      nombre: '',
      monto: 0,
      fecha: this.hoy
    });

    this.error.set('');
    this.respuesta.set(null);
  }

  private fechaActual(): string {

    const fecha = new Date();

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  private manejarError(e: HttpErrorResponse): void {

    switch (e.status) {

      case 0:
        this.error.set(
          'No se pudo conectar con el backend. Revise la red, el servidor y CORS.'
        );
        break;

      case 400:
        this.error.set(
          e.error?.mensaje ||
          e.error?.message ||
          'Los datos enviados no son válidos.'
        );
        break;

      case 401:
        this.error.set(
          'Sesión no válida o expirada. Inicie sesión nuevamente.'
        );
        break;

      case 403:
        this.error.set(
          'No tiene permisos para realizar esta operación.'
        );
        break;

      case 404:
        this.error.set(
          'No se encontró el endpoint solicitado.'
        );
        break;

      default:
        this.error.set(
          'Ocurrió un error inesperado en el servidor.'
        );
    }
  }
}