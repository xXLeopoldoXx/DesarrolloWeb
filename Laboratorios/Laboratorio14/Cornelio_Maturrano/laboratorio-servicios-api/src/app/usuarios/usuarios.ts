import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import { Usuario, UsuarioRequest } from './usuario.model';
import { UsuarioService } from './usuario.service';

@Component({
  selector: 'app-usuarios',
  imports: [ReactiveFormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit {

  private readonly usuarioService = inject(UsuarioService);
  private readonly fb = inject(FormBuilder);

  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly usuarioEditandoId = signal<number | null>(null);
  protected readonly busqueda = signal('');

  protected readonly usuariosFiltrados = computed(() => {
    const texto = this.busqueda().toLowerCase().trim();

    return this.usuarios().filter(usuario =>
      usuario.name.toLowerCase().includes(texto) ||
      usuario.email.toLowerCase().includes(texto)
    );
  });

  protected readonly formulario = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    website: ['']
  });

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  protected cargarUsuarios(): void {
    this.cargando.set(true);
    this.error.set('');
    this.mensaje.set('');

    this.usuarioService.obtenerTodos()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: usuarios => this.usuarios.set(usuarios),
        error: error => {
          console.error(error);
          this.error.set('No se pudo obtener la lista de usuarios.');
        }
      });
  }

  protected guardar(): void {
    this.error.set('');
    this.mensaje.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.error.set('Revise los campos obligatorios.');
      return;
    }

    const datos: UsuarioRequest = this.formulario.getRawValue();
    const id = this.usuarioEditandoId();

    this.guardando.set(true);

    const solicitud$ = id === null
      ? this.usuarioService.crear(datos)
      : this.usuarioService.actualizar(id, datos);

    solicitud$
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: respuesta => {
          if (id === null) {
            this.usuarios.update(lista => [
              respuesta,
              ...lista.filter(u => u.id !== respuesta.id)
            ]);

            this.mensaje.set(
              `Usuario creado. ID recibido: ${respuesta.id}`
            );
          } else {
            this.usuarios.update(lista =>
              lista.map(u =>
                u.id === id ? { ...u, ...respuesta, id } : u
              )
            );

            this.mensaje.set('Usuario actualizado correctamente.');
          }

          this.cancelarEdicion();
        },
        error: error => {
          console.error(error);
          this.error.set('La operación no pudo completarse.');
        }
      });
  }

  protected editar(usuario: Usuario): void {
    this.usuarioEditandoId.set(usuario.id);
    this.formulario.patchValue(usuario);
    this.error.set('');
    this.mensaje.set(`Editando a ${usuario.name}`);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelarEdicion(): void {
    this.usuarioEditandoId.set(null);
    this.formulario.reset();
  }

  protected eliminar(usuario: Usuario): void {
    if (!window.confirm(`¿Desea eliminar a ${usuario.name}?`)) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');

    this.usuarioService.eliminar(usuario.id).subscribe({
      next: () => {
        this.usuarios.update(lista =>
          lista.filter(u => u.id !== usuario.id)
        );

        this.mensaje.set('Usuario eliminado correctamente.');
      },
      error: error => {
        console.error(error);
        this.error.set('No se pudo eliminar el usuario.');
      }
    });
  }

  protected cambiarCorreo(usuario: Usuario): void {
    const correo = window.prompt('Ingrese el nuevo correo:', usuario.email);

    if (correo === null) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      this.error.set('Ingrese un correo válido.');
      return;
    }

    this.usuarioService.actualizarParcial(
      usuario.id,
      { email: correo.trim() }
    ).subscribe({
      next: respuesta => {
        this.usuarios.update(lista =>
          lista.map(u =>
            u.id === usuario.id
              ? { ...u, email: respuesta.email }
              : u
          )
        );

        this.mensaje.set('Correo actualizado mediante PATCH.');
      },
      error: error => {
        console.error(error);
        this.error.set('No se pudo actualizar el correo.');
      }
    });
  }
}