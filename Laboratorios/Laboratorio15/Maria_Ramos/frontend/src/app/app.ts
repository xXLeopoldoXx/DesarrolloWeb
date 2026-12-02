
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AppFooter } from './shared/app-footer/app-footer';
import { AuthService } from './security/auth.service';

import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    AppFooter
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {

  authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit(): void {
    if (this.authService.estaAutenticado()) {
      this.authService.obtenerUsuario().pipe(
        catchError(() => {
          this.authService.cerrarSesion();
          return of(null);
        })
      ).subscribe();
    }
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}

