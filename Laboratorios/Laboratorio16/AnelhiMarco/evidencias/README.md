# Evidencias del Laboratorio 16

Verificación del 3 de diciembre de 2026 con Chrome, Angular, Spring Boot y PostgreSQL 18.6 temporal. Los datos y las cuentas son ficticios. La [traza HTTP](traza-http.json) registra método, ruta, código y datos relevantes de las respuestas. Solo indica si hubo Bearer, sin conservar su valor.

## Matriz de la guía

| ID | Escenario | Esperado | Observado |
| --- | --- | --- | --- |
| T01 | API detenida | Mensaje de conexión en Angular | Chrome no recibió respuesta HTTP. Angular informó estado 0 y mostró un aviso. |
| T02 | GET de estado con JWT | 200 y OPERATIVO | Chrome recibió 200, servicio Tienda UTP API y fecha ISO. |
| T03 | GET sin JWT | 401 | Spring Security respondió 401. |
| T04 | GET con JWT inválido | 401 | Spring Security respondió 401. |
| T05 | POST válido | 200 con monto y fecha ISO | Chrome recibió 200, monto numérico 125.5 y fecha 2026-10-01. El correo se omitió. |
| T06 | Nombre de un carácter | 400 VALIDACION | El backend devolvió VALIDACION y señaló el nombre. |
| T07 | Monto negativo | 400 VALIDACION | El backend devolvió VALIDACION y señaló el monto. |
| T08 | Fecha dd/MM/yyyy | 400 JSON_INVALIDO | El servidor devolvió JSON_INVALIDO al intentar leer la fecha. |
| T09 | Monto ausente | 400 VALIDACION | El backend devolvió VALIDACION por monto obligatorio. |
| T10 | Ruta plural incorrecta | 404 con JWT válido | GET `/api/diagnosticos/estado` devolvió 404. |
| T11 | USER solicita recurso ADMIN | 403 | GET `/api/admin/resumen` devolvió 403 con un token USER. |
| T12 | Origen no permitido | Bloqueo CORS en Chrome | Chrome bloqueó `http://127.0.0.1:4200`. El OPTIONS directo devolvió 403 sin Allow-Origin. |
| T13 | Preflight desde el origen permitido | Cabeceras CORS para POST y JWT | OPTIONS 200 con `http://localhost:4200`, POST, Authorization y Content-Type, sin cabecera de credenciales. |
| T14 | Pruebas de Angular | Vitest sin fallas | 9 pruebas aprobadas, incluidas 3 del servicio de diagnóstico. |
| T15 | Build de Angular | Compilación de producción correcta | `npm.cmd run build` terminó con código 0. |

Maven aprobó 32 pruebas y empaquetó Spring Boot. PostgreSQL contenía dos cuentas ficticias de demostración y, antes y después del diagnóstico, cero productos y cero movimientos. Una dirección ficticia válida se devolvió en la respuesta. Un correo inválido se rechazó en el formulario y también en la API.

## Cómo interpretar los errores

- **400**. Spring Boot llegó al controlador. `VALIDACION` indica que pudo leer el JSON. `JSON_INVALIDO` indica que no pudo transformarlo al DTO.
- **401**. La capa de autenticación rechazó o no recibió el JWT, antes de ejecutar el controlador.
- **403**. Spring Security reconoció el token USER del caso T11 pero restringió el recurso a ADMIN. En T12 se observó un 403 distinto, generado por el filtro CORS durante el preflight.
- **404**. Con un JWT válido, una ruta mal escrita alcanzó el enrutamiento de Spring MVC, que no encontró el recurso.

## Capturas del navegador

1. [Validación de correo](frontend/01-validacion-correo.png)
2. [Diagnóstico y respuesta correcta](frontend/02-diagnostico-correcto.png)
3. [Formulario en pantalla móvil](frontend/03-diagnostico-movil.png)
4. [Pantalla abierta desde un origen bloqueado](frontend/04-origen-bloqueado.png)
5. [Mensaje con el backend apagado](frontend/05-backend-apagado.png)
