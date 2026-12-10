import { HttpErrorResponse } from '@angular/common/http';

export function obtenerMensajeError(
  error: HttpErrorResponse
): string {

  switch (error.status) {

    case 0:
      return 'No se pudo conectar con el servidor.';

    case 400:
      return error.error?.message
        || 'Los datos ingresados no son válidos.';

    case 401:
      return 'Credenciales incorrectas o sesión expirada.';

    case 403:
      return 'No tienes permisos para realizar esta operación.';

    case 404:
      return 'El recurso solicitado no existe.';

    case 409:
      return 'Conflicto al realizar la operación.';

    case 500:
      return 'Error interno del servidor.';

    default:
      return 'Ocurrió un error inesperado.';
  }
}