import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';

import { AuthService } from '../../core/auth';
import { obtenerMensajeError } from '../../core/http-error';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = signal('');
  cargando = signal(false);

  formulario = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  iniciarSesion(): void {

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.error.set('');
    this.cargando.set(true);

    this.auth.login(this.formulario.getRawValue())
      .pipe(
        switchMap(() => this.auth.cargarUsuario())
      )
      .subscribe({
        next: () => {
          this.cargando.set(false);
          this.router.navigate(['/productos']);
        },
        error: error => {
          this.auth.logout();
          this.error.set(obtenerMensajeError(error));
          this.cargando.set(false);
        }
      });
  }
}