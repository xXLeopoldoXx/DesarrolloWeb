import { JsonPipe } from '@angular/common';
import {
  Component,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { finalize } from 'rxjs';

import {
  edadMinimaValidator,
  passwordsIgualesValidator,
  correoUniversitarioValidator
} from '../../validators/registro.validators';

import {
  RegistroService
} from '../../services/registro.service';

@Component({
  selector: 'app-formulario-reactivo',
  imports: [ReactiveFormsModule, JsonPipe],
  templateUrl: './formulario-reactivo.html',
  styleUrl: './formulario-reactivo.css'
})
export class FormularioReactivo {

private readonly fb = inject(FormBuilder);
private readonly registroService = inject(RegistroService);
private readonly cdr = inject(ChangeDetectorRef);

  mensajeExito = '';
  mensajeError = '';
  enviando = false;

  readonly registroForm = this.fb.group(
    {
      nombre: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(60)
      ]),

      dni: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^\d{8}$/)
      ]),

      correo: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.email,
        correoUniversitarioValidator
      ]),

      edad: this.fb.control<number | null>(null, [
        Validators.required,
        edadMinimaValidator(18)
      ]),

      telefono: this.fb.nonNullable.control('', [
        Validators.pattern(/^\d{9}$/)
      ]),

      password: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)
      ]),

      confirmarPassword: this.fb.nonNullable.control('', [
        Validators.required
      ]),

      aceptaTerminos: this.fb.nonNullable.control(false, [
        Validators.requiredTrue
      ]),

      habilidades: this.fb.array([
        this.crearControlHabilidad()
      ]),

      direcciones: this.fb.array([
        this.crearGrupoDireccion()
      ])
    },
    {
      validators: passwordsIgualesValidator
    }
  );

  get habilidades(): FormArray {
    return this.registroForm.controls.habilidades;
  }

  private crearControlHabilidad() {
    return this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2)
    ]);
  }

  agregarHabilidad(): void {
    this.habilidades.push(this.crearControlHabilidad());
  }

  eliminarHabilidad(indice: number): void {
    if (this.habilidades.length > 1) {
      this.habilidades.removeAt(indice);
    }
  }

  get direcciones(): FormArray {
    return this.registroForm.controls.direcciones;
  }

  private crearGrupoDireccion() {
    return this.fb.group({
      departamento: this.fb.nonNullable.control('', [
        Validators.required
      ]),

      provincia: this.fb.nonNullable.control('', [
        Validators.required
      ]),

      direccion: this.fb.nonNullable.control('', [
        Validators.required
      ])
    });
  }

  agregarDireccion(): void {
    this.direcciones.push(this.crearGrupoDireccion());
  }

  eliminarDireccion(indice: number): void {
    if (this.direcciones.length > 1) {
      this.direcciones.removeAt(indice);
    }
  }

  enviar(): void {

    if (this.enviando) {
      return;
    }

    this.mensajeExito = '';
    this.mensajeError = '';

    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    const datos = this.registroForm.getRawValue();

    console.log('Datos del formulario reactivo:', {
      ...datos,
      password: '********',
      confirmarPassword: '********'
    });

    this.enviando = true;

    this.registroService.registrar(datos)
     .pipe(
  finalize(() => {
    this.enviando = false;
    this.cdr.markForCheck();
  })
)
      .subscribe({

        next: (respuesta) => {
          this.mensajeExito =
            `${respuesta.mensaje}: ${respuesta.nombre}.`;

          console.log(
            'Respuesta del backend:',
            respuesta
          );
        },

        error: (error: HttpErrorResponse) => {

          if (error.status === 0) {

            this.mensajeError =
              'No se pudo conectar con el servidor.';

          } else if (error.status === 400) {

            const errores = error.error?.errores;

            this.mensajeError = errores
              ? Object.values(errores).join(' | ')
              : 'Los datos enviados no son válidos.';

          } else {

            this.mensajeError =
              'Ocurrió un error al realizar el registro.';
          }
        }
      });
  }

  limpiar(): void {

    if (this.enviando) {
      return;
    }

    this.registroForm.reset({
      nombre: '',
      dni: '',
      correo: '',
      edad: null,
      telefono: '',
      password: '',
      confirmarPassword: '',
      aceptaTerminos: false,
      habilidades: [''],
      direcciones: [
        {
          departamento: '',
          provincia: '',
          direccion: ''
        }
      ]
    });

    while (this.habilidades.length > 1) {
      this.habilidades.removeAt(
        this.habilidades.length - 1
      );
    }

    while (this.direcciones.length > 1) {
      this.direcciones.removeAt(
        this.direcciones.length - 1
      );
    }

    this.habilidades.at(0).reset('');

    this.direcciones.at(0).reset({
      departamento: '',
      provincia: '',
      direccion: ''
    });

    this.mensajeExito = '';
    this.mensajeError = '';
  }
}