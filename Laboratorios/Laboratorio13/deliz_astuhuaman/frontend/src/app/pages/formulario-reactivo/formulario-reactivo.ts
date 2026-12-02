import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  dominioCorreoValidator,
  edadMinimaValidator,
  passwordsIgualesValidator
} from '../../validators/registro.validators';

type DireccionForm = FormGroup<{
  departamento: FormControl<string>;
  provincia: FormControl<string>;
  direccion: FormControl<string>;
}>;

@Component({
  selector: 'app-formulario-reactivo',
  imports: [ReactiveFormsModule, JsonPipe],
  templateUrl: './formulario-reactivo.html',
  styleUrl: './formulario-reactivo.css'
})
export class FormularioReactivoComponent {
  private readonly fb = inject(FormBuilder);

  mensajeExito = '';

  readonly registroForm = this.fb.group(
    {
      nombre: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(60)
      ]),
      correo: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.email,
        dominioCorreoValidator('universidad.edu.pe')
      ]),
      dni: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^\d{8}$/)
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

  get direcciones(): FormArray<DireccionForm> {
    return this.registroForm.controls.direcciones;
  }

  private crearControlHabilidad() {
    return this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2)
    ]);
  }

  private crearGrupoDireccion(): DireccionForm {
    return this.fb.group({
      departamento: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(2)
      ]),
      provincia: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(2)
      ]),
      direccion: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(5)
      ])
    });
  }

  agregarHabilidad(): void {
    this.habilidades.push(this.crearControlHabilidad());
  }

  eliminarHabilidad(indice: number): void {
    if (this.habilidades.length > 1) {
      this.habilidades.removeAt(indice);
    }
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
    this.mensajeExito = '';

    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    const datos = this.registroForm.getRawValue();
    console.log('Datos del formulario reactivo:', datos);
    this.mensajeExito = `Registro preparado para ${datos.nombre}.`;
  }

  limpiar(): void {
    while (this.habilidades.length > 1) {
      this.habilidades.removeAt(this.habilidades.length - 1);
    }

    while (this.direcciones.length > 1) {
      this.direcciones.removeAt(this.direcciones.length - 1);
    }

    this.registroForm.reset({
      nombre: '',
      correo: '',
      dni: '',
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

    this.mensajeExito = '';
  }
}
