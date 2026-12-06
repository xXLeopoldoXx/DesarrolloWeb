# Laboratorio 16 — Comunicación entre frontend y backend (Tienda UTP)

**Alumno:** Leopoldo Brito Ruiz · **Curso:** Desarrollo Web Integrado · **Semana 16**

Diagnóstico y solución de problemas de integración entre Angular 22 y la API Spring Boot protegida con JWT.
Se parte del Laboratorio 15 (mismo backend y frontend) y se agrega un **módulo temporal de diagnóstico** que no toca el inventario.

> **Adaptaciones.** Igual que en el Lab 15: PostgreSQL en lugar de MySQL, puerto **8081** (el 8080 lo usa Jenkins en esta máquina) y
> Java 21. Las URL de la guía con `:8080` corresponden aquí a `:8081`.

## Qué se agregó

### Backend (`src/main/java/com/utp/tienda/`)
| Archivo | Contenido |
|---|---|
| `dto/SolicitudIntegracion.java` | `record` con `@NotBlank @Size(min=3) nombre`, `@DecimalMin("0.01") BigDecimal monto`, `@PastOrPresent LocalDate fecha` y `@Email correo` **opcional** (reto intermedio) |
| `dto/RespuestaIntegracion.java` | Respuesta tipada; Jackson devuelve la fecha como `"yyyy-MM-dd"` |
| `dto/ApiError.java` | Contrato uniforme de error: `codigo`, `mensaje`, `fecha` |
| `controller/IntegracionController.java` | `GET /api/diagnostico/estado` y `POST /api/diagnostico/validar` (requieren JWT) |
| `controller/ApiExceptionHandler.java` | Se **integraron aquí** las reglas del `IntegracionErrorHandler` de la guía (ya existía un `@RestControllerAdvice`): `VALIDACION` y `JSON_INVALIDO` |
| `config/CorsConfig.java` | (desde el Lab 15) origen explícito `http://localhost:4200`, `Authorization` y `Content-Type`, sin `*`, `allowCredentials(false)` |
| `test/.../IntegracionControllerTest.java` | T02–T10 automatizadas |

### Frontend (`frontend/src/app/`)
| Archivo | Contenido |
|---|---|
| `models/integracion.model.ts` | Interfaces equivalentes a los `record` de Java |
| `core/integracion.service.ts` | `estado()` (GET con **timeout + 2 reintentos solo ante error de red**) y `validar()` (POST, **nunca** se reintenta) |
| `core/diagnostico-error.interceptor.ts` | Registra método, ruta sin query y status; nunca tokens ni cuerpos |
| `pages/diagnostico/` | Pantalla con estado de la API, formulario reactivo y mensajes por tipo de error |
| `app.routes.ts` / `app.config.ts` / `app.html` | Ruta `/diagnostico` con `authGuard`, interceptor registrado y enlace en el menú |
| `core/integracion.service.spec.ts` | Prueba de la guía + POST, reintento ante status 0, sin reintento ante 401 ni en POST |

## Contrato de la API

| Operación | Entrada | Salida |
|---|---|---|
| `GET /api/diagnostico/estado` | `Authorization: Bearer JWT` | 200 `{estado, servicio, fecha}` |
| `POST /api/diagnostico/validar` | JWT + `{nombre, monto, fecha, correo?}` | 200 `RespuestaIntegracion` o 400 `ApiError` |
| `GET /api/productos` | JWT, USER o ADMIN | 200 lista JSON |
| `POST /api/productos` | JWT + ADMIN + JSON | 201 |

**Contrato de fechas:** `<input type="date">` entrega `"2026-10-01"` → se envía como texto → Java `LocalDate` → la respuesta vuelve
`"2026-10-01"`. No se convierte a `Date` en Angular (evita el corrimiento de día por zona horaria).

## Cómo ejecutarlo
Igual que el Lab 15 (backend con `DB_PASSWORD` y `JWT_SECRET_BASE64`; frontend con `npm start`) y luego abrir
`http://localhost:4200/diagnostico` después de iniciar sesión.

## Pruebas automatizadas
| Proyecto | Comando | Resultado |
|---|---|---|
| Backend | `.\mvnw.cmd clean test` | **28 pruebas, 0 fallos** (`IntegracionControllerTest` 10, `SeguridadInventarioTest` 10, `ProductoServiceTest` 7, `TiendaApplicationTests` 1) |
| Frontend | `npx ng test --watch=false` | **15 pruebas, 0 fallos** (4 archivos) |
| Frontend | `npx ng build` | Compila sin errores |

## Matriz de pruebas (resultados reales)
Ejecutada contra la API real (`evidencias/api/matriz-pruebas-api.sh` → `matriz-pruebas-api.txt`) y en el navegador.

| ID | Escenario | Esperado | Obtenido |
|---|---|---|---|
| T01 | Backend detenido, Angular hace GET | Error de transporte y mensaje claro | ✅ 3 intentos `ERR_CONNECTION_REFUSED` y «Sin respuesta de API…» |
| T02 | `GET /estado` con JWT válido | 200 OPERATIVO | ✅ 200 `{estado: OPERATIVO, servicio: Tienda UTP API, fecha: 2026-12-05}` |
| T03 | GET sin JWT | 401 | ✅ 401 |
| T04 | GET con JWT inválido | 401 | ✅ 401 |
| T05 | POST válido ISO | 200 y JSON correcto | ✅ 200; `"monto":125.50` (número sin comillas), `"fecha":"2026-10-01"` |
| T06 | Nombre de 1 carácter | 400 VALIDACION | ✅ 400 `nombre: debe tener al menos 3 caracteres` |
| T07 | Monto negativo | 400 VALIDACION | ✅ 400 `monto: debe ser mayor o igual a 0.01` |
| T08 | Fecha `dd/MM/yyyy` | 400 JSON_INVALIDO | ✅ 400 `JSON_INVALIDO` |
| T09 | Sin campo monto | 400 VALIDACION | ✅ 400 `monto: es obligatorio` |
| T10 | `/api/diagnosticos/estado` con JWT | 404 | ✅ 404 (sin token da 401: la seguridad responde antes que el mapping) |
| T11 | USER en operación de ADMIN | 403 | ✅ 403 |
| T12 | Frontend en origen no autorizado | CORS bloqueado | ✅ App servida en `localhost:4201`: el navegador bloquea el preflight (consola) |
| T13 | Preflight con origen permitido | `Access-Control-Allow-*` correctas | ✅ 200, origen `http://localhost:4200`, métodos y cabeceras |
| T14 | `IntegracionService` automatizado | `ng test` sin fallos | ✅ 15/15 |
| T15 | Compilación de producción | `ng build` correcto | ✅ |
| — | GET donde corresponde POST | 405 | ✅ 405 |
| Reto | Correo opcional válido / inválido | 200 / 400 | ✅ 200 / 400 `correo: no tiene un formato válido` |

## Retos complementarios
- **Básico (distinguir fallas):** 400 = el servidor recibió la petición pero los datos no cumplen el contrato (capa de validación);
  401 = falta el JWT o no es válido (filtro de Spring Security, antes del controlador); 403 = el JWT es válido pero el rol no alcanza
  (regla de autorización); 404 = la ruta no existe (mapping del controlador o URL mal escrita). Ver la matriz.
- **Intermedio (contrato extendido):** campo opcional `correo` en el `record` y en la interfaz. Sin enviarlo → 200 con `correo: null`;
  con formato inválido → 400 `VALIDACION`. En Angular, `Validators.email` muestra el mensaje antes de enviar.
- **Avanzado (tolerancia a fallos):** `timeout(5000)` + `retry` con 2 reintentos y 500 ms de espera **solo** para el GET de estado y
  **solo** ante status 0. Un 401/403/404 no se reintenta (fallaría igual) y el POST nunca se reintenta: si el servidor procesó la
  primera petición pero la respuesta se perdió, reintentar duplicaría la operación.

## Evidencias (`evidencias/`)
| Archivo | Qué demuestra |
|---|---|
| `frontend/01-diagnostico-post-valido.jpg` | Estado OPERATIVO y POST válido con fecha ISO |
| `frontend/02-error-validacion-servidor.jpg` | Fecha futura: el backend responde 400 `VALIDACION` y la pantalla lo muestra |
| `frontend/03-cors-origen-no-autorizado.jpg` | Login desde un origen no permitido: bloqueado por CORS |
| `frontend/04-backend-apagado-reintentos.jpg` | Backend detenido: mensaje claro tras los reintentos |
| `frontend/consola-y-network.txt` | Peticiones de Network (con preflight) y mensajes de consola, sin secretos |
| `api/matriz-pruebas-api.txt` | Resultados T02–T13 contra la API real |

## Preguntas de reflexión
- **¿Por qué funciona en Postman y falla con CORS en el navegador?** Postman no aplica la política de mismo origen; el navegador sí,
  y bloquea la respuesta si el servidor no autoriza el origen.
- **¿Qué aporta Network?** URL exacta, método, cabeceras, payload, status y respuesta: permite ubicar la capa que falló.
- **¿Por qué la validación de Angular no sustituye a Jakarta Validation?** El cliente se puede saltar (Postman, consola); el servidor
  es la última barrera y debe validar siempre.
- **Serializar en Java vs tipar en TypeScript.** Jackson convierte objetos a JSON de verdad; la interfaz TypeScript solo describe lo que
  se espera y no valida en tiempo de ejecución.
- **¿Por qué LocalDate no es un instante UTC?** Es una fecha de calendario sin hora ni zona; convertirla a instante puede cambiarla de día.
- **401 vs 403.** 401: no autenticado (token ausente, vencido o firma inválida). 403: autenticado pero sin el rol requerido.
- **¿Para qué documentar el contrato?** Para que frontend y backend trabajen en paralelo con los mismos nombres, tipos, rutas y errores.
