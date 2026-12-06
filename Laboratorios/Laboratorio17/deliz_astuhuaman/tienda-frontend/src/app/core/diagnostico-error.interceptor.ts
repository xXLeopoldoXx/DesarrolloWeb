import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';

/**
 * Registra metodo, ruta SIN query y estado. No registra tokens, cabeceras Authorization,
 * contrasenas ni cuerpos JSON.
 */
export const diagnosticoErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((e: HttpErrorResponse) => {
      if (req.url.startsWith(environment.apiUrl)) {
        console.warn('API:', req.method, req.url.split('?')[0], 'status:', e.status);
      }
      return throwError(() => e);
    })
  );
