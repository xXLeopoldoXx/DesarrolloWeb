import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';
import { API } from './api';

export const diagnosticoErrorInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API + '/')) {
    return next(request);
  }

  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse) {
          const ruta = request.url.split('?', 1)[0];
          console.warn('API', request.method, ruta, 'HTTP', error.status);
        }
      },
    }),
  );
};
