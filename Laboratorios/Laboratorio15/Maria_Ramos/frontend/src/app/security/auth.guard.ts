import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from './auth.service';
import { map, catchError, of } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estaAutenticado()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }

  if (authService.usuarioActual()) {
    return authService.tieneRol('ROLE_ADMIN')
      ? true
      : router.createUrlTree(['/']);
  }

  return authService.obtenerUsuario().pipe(
    map(usuario =>
      usuario.roles.includes('ROLE_ADMIN')
        ? true
        : router.createUrlTree(['/'])
    ),
    catchError(() => {
      authService.cerrarSesion();
      return of(router.createUrlTree(['/login']));
    })
  );
};