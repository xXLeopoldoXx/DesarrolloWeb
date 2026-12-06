import { HttpErrorResponse } from '@angular/common/http';

/** Traduce un error HTTP a un mensaje comprensible para el usuario. */
export function mensajeHttp(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado.';
  }
  const detalle = typeof e.error?.mensaje === 'string' ? e.error.mensaje : '';

  switch (e.status) {
    case 0:
      return 'Sin respuesta del servidor: revise que la API esté encendida.';
    case 400:
      return detalle || 'Los datos enviados no son válidos.';
    case 401:
      return detalle || 'Sesión ausente o vencida. Inicie sesión nuevamente.';
    case 403:
      return 'No tiene permisos para realizar esta operación.';
    case 404:
      return detalle || 'No se encontró el recurso solicitado.';
    case 409:
      return detalle || 'La operación entra en conflicto con el estado actual.';
    default:
      return `Error del servidor (HTTP ${e.status}).`;
  }
}
