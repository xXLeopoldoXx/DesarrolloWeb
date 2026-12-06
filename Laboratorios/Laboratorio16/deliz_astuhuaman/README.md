# Laboratorio 16 · Comunicación Frontend ↔ Backend y diagnóstico de integración

Guía: *Semana 16 – Comunicación entre frontend y backend. Resolución de problemas comunes*.
Punto de partida: el proyecto integrado del Laboratorio 15 (mismas carpetas `tienda/` y `tienda-frontend/`).

## Qué se agregó sobre el Laboratorio 15

**Backend (`tienda/`)**
- `dto/SolicitudIntegracion` y `dto/RespuestaIntegracion` (records con Jakarta Validation; `BigDecimal` para el monto y `LocalDate` ISO para la fecha).
- `controller/IntegracionController`: `GET /api/diagnostico/estado` y `POST /api/diagnostico/validar` (requieren JWT).
- `exception/ApiExceptionHandler`: ahora también responde **404** con `ApiError` (`RUTA_NO_ENCONTRADA`). Los manejadores `VALIDACION` y `JSON_INVALIDO` ya existían desde el lab 15, por eso **no se duplicó** el `@RestControllerAdvice` (la guía lo recomienda así).
- CORS: una sola `CorsConfigurationSource` con origen exacto `http://localhost:4200`, ya conectada con `http.cors(...)` en la cadena de seguridad.

**Frontend (`tienda-frontend/`)**
- `models/integracion.model.ts`, `core/integracion.service.ts`, `pages/diagnostico/` (ruta `/diagnostico` protegida por `authGuard`).
- `core/diagnostico-error.interceptor.ts`: registra método, ruta sin query y estado; **nunca** tokens ni cuerpos. Registrado junto con `authInterceptor` en una sola llamada a `provideHttpClient`.

**Retos de la guía resueltos**
- *Intermedio:* campo opcional `correo` en DTO Java, interfaz TypeScript y formulario. Sin el campo → 200; con un correo inválido → 400 `VALIDACION`.
- *Avanzado:* `estado()` (GET idempotente) usa **un** reintento limitado con `retry`. El POST no se reintenta nunca: podría duplicar una operación si la primera petición sí llegó al servidor.

> Nota: la guía importa `authGuard` desde `./core/auth.guard`; en este proyecto el archivo se llama `core/auth.guards.ts` (así quedó desde el lab 15), por lo que se usó ese import.

## Contrato de la API

| Operación | Entrada | Salida |
|-----------|---------|--------|
| `GET /api/diagnostico/estado` | `Authorization: Bearer <JWT>` | 200 `{estado, servicio, fecha}` |
| `POST /api/diagnostico/validar` | JWT + `{nombre, monto, fecha, correo?}` | 200 `RespuestaIntegracion` · 400 `ApiError` |
| `GET /api/productos` | JWT (USER/ADMIN) | 200 lista JSON |
| `POST /api/productos` | JWT (ADMIN) + JSON | 201 producto |

Contrato de fecha: `<input type="date">` → `"2026-10-01"` → `LocalDate` → `"2026-10-01"`. Sin `Date` ni zonas horarias.

## Ejecutar

Igual que el laboratorio 15 (ver su README): backend con `SPRING_PROFILES_ACTIVE=h2,lab` (o MySQL) y `ng serve` en `tienda-frontend`.

## Pruebas automatizadas

```powershell
cd tienda;          ./mvnw clean test       # 27 pruebas
cd tienda-frontend; ng test --watch=false   # 8 pruebas
cd tienda-frontend; ng build
```

## Matriz de pruebas (guía §11)

| ID | Escenario | Resultado | Cómo se verificó |
|----|-----------|-----------|------------------|
| T01 | Backend detenido, Angular hace GET | Error de transporte con mensaje claro (`status 0`) | manual (la pantalla muestra «Sin respuesta de API…») |
| T02 | GET estado con JWT | 200 `OPERATIVO` | `DiagnosticoIntegrationTest` |
| T03 | GET sin JWT | 401 | `DiagnosticoIntegrationTest` |
| T04 | GET con JWT inválido | 401 | `DiagnosticoIntegrationTest` |
| T05 | POST válido ISO | 200, fecha ISO, monto numérico | `DiagnosticoIntegrationTest` |
| T06 | Nombre de 1 carácter | 400 `VALIDACION` | `DiagnosticoIntegrationTest` |
| T07 | Monto negativo | 400 `VALIDACION` | `DiagnosticoIntegrationTest` |
| T08 | Fecha `dd/MM/yyyy` | 400 `JSON_INVALIDO` | `DiagnosticoIntegrationTest` |
| T09 | Falta `monto` | 400 `VALIDACION` | `DiagnosticoIntegrationTest` |
| T10 | `/api/diagnosticos/estado` con JWT | 404 `RUTA_NO_ENCONTRADA` | `DiagnosticoIntegrationTest` |
| T11 | USER en operación ADMIN | 403 | `DiagnosticoIntegrationTest` |
| T12 | Origen no autorizado | preflight rechazado (403 sin cabeceras CORS) | `DiagnosticoIntegrationTest` |
| T13 | Origen permitido | `Access-Control-Allow-Origin: http://localhost:4200` | `DiagnosticoIntegrationTest` |
| T14 | `ng test` | 8 pruebas en verde | ejecutado |
| T15 | `ng build` | compila sin errores | ejecutado |

### Reproducir los errores a mano (con la API en marcha)

```bash
# Preflight CORS (paso 13 de la guía)
curl -i -X OPTIONS http://localhost:8080/api/diagnostico/validar \
  -H "Origin: http://localhost:4200" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: authorization,content-type"

# 400 VALIDACION  (nombre "A", monto -10)
# 400 JSON_INVALIDO (fecha "01/10/2026")
# 404  GET /api/diagnosticos/estado   <- plural: ruta incorrecta
```

Paso 28 (error CORS a propósito): quitar `http://localhost:4200` de `CORS_ORIGINS`, reiniciar la API y observar el bloqueo en la consola; luego **restaurarlo**. No se desactiva la seguridad del navegador.

## Reflexión

- **Postman funciona pero el navegador falla por CORS:** Postman no aplica la política de mismo origen; solo el navegador envía el preflight y bloquea la lectura.
- **Qué aporta Network que no da el mensaje en pantalla:** URL real, método, cabeceras (Origin/Authorization), cuerpo enviado, código y JSON de respuesta.
- **Validación en Angular vs Jakarta Validation:** Angular mejora la experiencia, pero se puede saltar con curl; el backend es quien protege los datos.
- **Serializar en Java vs tipar en TypeScript:** Jackson convierte realmente; las interfaces TS solo existen al compilar y no validan el JSON en ejecución.
- **`LocalDate` no es un instante UTC:** representa un día de calendario; tratarlo como `Date` puede mover la fecha un día por la zona horaria.
- **401 vs 403:** 401 = no se pudo autenticar (token ausente/vencido/firma inválida); 403 = autenticado pero sin rol suficiente.
- **Documentar el contrato:** permite que dos equipos trabajen en paralelo con los mismos nombres y tipos.
- **status 0 ≠ siempre CORS:** también puede ser servidor caído o falla de red/TLS; se distingue con Console, Network y los logs del backend.
