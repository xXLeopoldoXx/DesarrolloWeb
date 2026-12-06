import { HttpErrorResponse } from '@angular/common/http';

/** Traduce un error HTTP a un mensaje comprensible (escenarios 0 / 400 / 401 / 403 / 404 / 5xx). */
export function mensajeHttp(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado.';
  }

  const detalle: unknown = error.error?.message ?? error.error?.mensaje;
  const texto = typeof detalle === 'string' && detalle.trim() ? detalle : null;

  switch (error.status) {
    case 0:
      return 'No hay conexión con la API. Revisa que el servidor esté encendido y la red.';
    case 400:
      return texto ?? 'Los datos enviados no son válidos.';
    case 401:
      return 'Tu sesión no es válida o venció. Vuelve a iniciar sesión.';
    case 403:
      return 'No tienes permisos para esta operación.';
    case 404:
      return texto ?? 'El recurso solicitado no existe.';
    case 502:
    case 503:
    case 504:
      return 'El servidor de la API no responde (error ' + error.status + '). Inténtalo en unos minutos.';
    case 409:
      return texto ?? 'La operación entra en conflicto con el estado actual.';
    default:
      return error.status >= 500
        ? 'El servidor tuvo un problema. No se guardó ningún cambio parcial; inténtalo de nuevo.'
        : `Error HTTP ${error.status}.`;
  }
}
