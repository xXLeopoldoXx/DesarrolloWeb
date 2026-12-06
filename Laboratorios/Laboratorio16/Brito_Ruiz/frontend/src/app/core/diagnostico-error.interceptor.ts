import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';

/**
 * Registra en la consola los errores de NUESTRA API: método, ruta SIN query y status.
 * NUNCA registra tokens, contraseñas, cabeceras Authorization ni cuerpos JSON.
 * No reemplaza el manejo de cada pantalla: vuelve a lanzar el error.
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
