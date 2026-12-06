import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { mensajeHttp } from '../../core/http-error';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly procesando = signal(false);
  protected readonly error = signal('');

  protected readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  protected async entrar(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.procesando()) {
      return;
    }

    this.procesando.set(true);
    this.error.set('');
    try {
      const { username, password } = this.form.getRawValue();
      await this.auth.iniciarSesion(username, password);
      await this.router.navigateByUrl('/productos');
    } catch (e) {
      this.error.set(mensajeHttp(e));
    } finally {
      this.procesando.set(false);
    }
  }
}
