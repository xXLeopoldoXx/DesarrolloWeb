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
          const ruta = new URL(request.url).pathname;
          console.warn('API', request.method, ruta, 'HTTP', error.status);
        }
      },
    }),
  );
};
