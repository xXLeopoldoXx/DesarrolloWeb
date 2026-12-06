import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

/**
 * Adjunta "Authorization: Bearer" SOLO a las llamadas de nuestra API (nunca a terceros)
 * y excluye el login. Ante un 401 de la API limpia la sesion y envia al login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const esApiPropia = req.url.startsWith(environment.apiUrl);
  const esLogin = req.url === `${environment.apiUrl}/auth/login`;
  const token = auth.token();

  const peticion = esApiPropia && !esLogin && token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((e: HttpErrorResponse) => {
      if (esApiPropia && !esLogin && e.status === 401) {
        auth.limpiar();
        void router.navigateByUrl('/login');
      }
      return throwError(() => e);
    })
  );
};
