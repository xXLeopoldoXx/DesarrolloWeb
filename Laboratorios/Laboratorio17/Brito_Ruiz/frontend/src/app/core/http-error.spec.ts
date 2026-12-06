import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';

import { mensajeHttp } from './http-error';

const error = (status: number, cuerpo: unknown = null) => new HttpErrorResponse({ status, error: cuerpo });

describe('mensajeHttp', () => {
  it('distingue red caída (0), 401 y 403', () => {
    expect(mensajeHttp(error(0))).toContain('No hay conexión con la API');
    expect(mensajeHttp(error(401))).toContain('sesión');
    expect(mensajeHttp(error(403))).toContain('permisos');
  });

  it('muestra el mensaje del backend en un 400 de negocio', () => {
    expect(mensajeHttp(error(400, { message: 'Stock insuficiente. Disponible: 5' }))).toBe(
      'Stock insuficiente. Disponible: 5'
    );
  });

  it('usa un texto genérico si el backend no envía mensaje', () => {
    expect(mensajeHttp(error(404))).toBe('El recurso solicitado no existe.');
    expect(mensajeHttp(error(500))).toContain('No se guardó ningún cambio parcial');
    expect(mensajeHttp(error(502))).toContain('El servidor de la API no responde');
    expect(mensajeHttp(new Error('x'))).toBe('Ocurrió un error inesperado.');
  });
});
