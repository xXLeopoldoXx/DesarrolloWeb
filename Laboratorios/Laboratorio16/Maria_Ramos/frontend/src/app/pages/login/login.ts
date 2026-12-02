import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../security/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  private authService = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';

  cargando = signal(false);
  error = signal('');

  iniciarSesion(): void {
    this.error.set('');

    if (!this.username.trim() || !this.password.trim()) {
      this.error.set('Ingresa tu usuario y contraseña.');
      return;
    }

    this.cargando.set(true);

    this.authService.iniciarSesion({
      username: this.username,
      password: this.password
    }).subscribe({
      next: () => {
        this.authService.obtenerUsuario().subscribe({
          next: usuario => {
            this.cargando.set(false);

            if (usuario.roles.includes('ROLE_ADMIN')) {
              this.router.navigate(['/admin']);
            } else {
              this.router.navigate(['/productos']);
            }
          },
          error: () => {
            this.authService.cerrarSesion();
            this.cargando.set(false);
            this.error.set('No se pudo obtener la información del usuario.');
          }
        });
      },
      error: () => {
        this.cargando.set(false);
        this.error.set('Usuario o contraseña incorrectos.');
      }
    });
  }
}