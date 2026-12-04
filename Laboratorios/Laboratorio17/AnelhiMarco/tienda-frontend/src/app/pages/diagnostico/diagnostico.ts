import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { mensajeApi } from '../../core/api';
import { IntegracionService } from '../../core/integracion.service';
import { ApiError, EstadoIntegracion, RespuestaIntegracion } from '../../models/integracion.model';

function fechaLocal(): string {
  const hoy = new Date();
  return [
    String(hoy.getFullYear()),
    String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0'),
  ].join('-');
}

@Component({
  imports: [ReactiveFormsModule],
  templateUrl: './diagnostico.html',
  styleUrl: './diagnostico.scss',
})
export class Diagnostico {
  private readonly api = inject(IntegracionService);
  private readonly destroy = inject(DestroyRef);
  protected readonly hoy = fechaLocal();
  protected readonly estado = signal<EstadoIntegracion | null>(null);
  protected readonly respuesta = signal<RespuestaIntegracion | null>(null);
  protected readonly error = signal('');
  protected readonly operacion = signal<'estado' | 'validar' | null>(null);
  protected readonly formulario = inject(FormBuilder).group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
    fecha: ['', [
      Validators.required,
      control => typeof control.value === 'string' && control.value > this.hoy
        ? { fechaFutura: true }
        : null,
    ]],
    correo: ['', [Validators.email, Validators.maxLength(254)]],
  });

  constructor() {
    this.consultar();
  }

  protected consultar(): void {
    if (this.operacion()) return;
    this.estado.set(null);
    this.error.set('');
    this.operacion.set('estado');
    this.api.estado().pipe(
      takeUntilDestroyed(this.destroy),
      finalize(() => this.operacion.set(null)),
    ).subscribe({
      next: estado => this.estado.set(estado),
      error: (error: unknown) => this.error.set(this.mensaje(error)),
    });
  }

  protected enviar(): void {
    if (this.operacion()) return;
    this.error.set('');
    this.respuesta.set(null);
    const campos = this.formulario.controls;
    campos.nombre.setValue(campos.nombre.value?.trim() ?? '');
    campos.correo.setValue(campos.correo.value?.trim() ?? '');
    const { nombre, monto, fecha, correo } = this.formulario.getRawValue();
    if (this.formulario.invalid || !nombre || monto === null || !Number.isFinite(monto) || !fecha) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.operacion.set('validar');
    this.api.validar({ nombre, monto, fecha, ...(correo ? { correo } : {}) }).pipe(
      takeUntilDestroyed(this.destroy),
      finalize(() => this.operacion.set(null)),
    ).subscribe({
      next: respuesta => this.respuesta.set(respuesta),
      error: (error: unknown) => this.error.set(this.mensaje(error)),
    });
  }

  private mensaje(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Sin respuesta de la API. Revisa si Spring Boot está activo, la red y el origen permitido por CORS.';
      }
      if (error.status === 404) {
        return 'La ruta de diagnóstico no está disponible. Revisa la URL de la API.';
      }
      if (error.status === 400) {
        const datos = error.error as Partial<ApiError> | null;
        if (typeof datos?.codigo === 'string' && typeof datos?.mensaje === 'string') {
          return datos.codigo + ': ' + datos.mensaje;
        }
      }
    }
    return mensajeApi(error, 'No se pudo completar el diagnóstico. Revisa el estado HTTP y reintenta.');
  }
}
