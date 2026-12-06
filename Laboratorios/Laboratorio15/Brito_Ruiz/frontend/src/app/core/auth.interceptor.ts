import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

/**
 * Adjunta "Authorization: Bearer <token>" SOLO a las peticiones de nuestra API (nunca a otros sitios)
 * y nunca al login. Si la API responde 401 (token ausente, vencido o manipulado), limpia la sesión
 * y lleva al login. La autorización real la decide Spring Security, no este interceptor.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const esApi = req.url.startsWith(environment.apiUrl);
  const esLogin = req.url.endsWith('/auth/login');
  const token = auth.token();

  const peticion =
    esApi && !esLogin && token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && esApi && !esLogin) {
        auth.limpiar();
        void router.navigate(['/login'], { queryParams: { motivo: 'sesion' } });
      }
      return throwError(() => error);
    })
  );
};
