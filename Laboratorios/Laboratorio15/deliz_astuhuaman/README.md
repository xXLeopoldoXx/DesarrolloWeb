# Laboratorio 15 · Integración Angular + Spring Boot + JWT (Tienda UTP)

Guía: *Semana 15 – Integración de la aplicación web (APF3)*.

```
Laboratorio15/deliz_astuhuaman/
├── tienda/             Backend: Spring Boot 4.1 · Spring Security · JWT · JPA · MySQL (H2 para pruebas)
├── tienda-frontend/    Frontend: Angular 22 · SCSS · formularios reactivos · interceptor + guards
└── README.md
```

## Qué se implementó

| Capa | Contenido |
|------|-----------|
| Backend | `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/productos`, `GET /api/productos/rango` (JPQL), `POST /api/productos` (ADMIN), `POST /api/inventario/{id}/salida?cantidad=N` (ADMIN, transaccional), `GET /api/admin/resumen` (ADMIN) |
| Seguridad | JWT HS256, roles `ROLE_USER` / `ROLE_ADMIN`, CORS con origen exacto (`http://localhost:4200`), 401/403 con el mismo JSON `ApiError` |
| Inventario | Salida y movimiento en **una sola transacción**; `@Version` evita descuentos simultáneos inconsistentes (409) |
| Frontend | Login, catálogo con filtro por precio, alta de producto, panel ADMIN, **salida de stock con cantidad validada** (sección 6 de la guía), `authInterceptor`, `authGuard`/`adminGuard` |

El token JWT vive **solo en memoria** (señal de `AuthService`); al recargar el navegador la sesión visual desaparece (P15, comportamiento esperado).

## Requisitos

Java 21+, Node 22/24, Angular CLI 22. MySQL 8 es opcional: sin MySQL se usa el perfil `h2`.

## Ejecutar

### Backend sin MySQL (H2 en memoria)

```powershell
cd tienda
$env:SPRING_PROFILES_ACTIVE = "h2,lab"
$env:LAB_ADMIN_PASSWORD = "<clave-admin-local>"   # opcional: si falta se genera y se muestra en el log
$env:LAB_USER_PASSWORD  = "<clave-user-local>"
./mvnw spring-boot:run
```

### Backend con MySQL

```powershell
$env:SPRING_PROFILES_ACTIVE = "lab"
$env:SPRING_DATASOURCE_URL = "jdbc:mysql://localhost:3306/tienda_db?allowPublicKeyRetrieval=true&sslMode=DISABLED"
$env:SPRING_DATASOURCE_USERNAME = "tienda_app"
$env:SPRING_DATASOURCE_PASSWORD = "<clave-bd>"
$env:JWT_SECRET_BASE64 = "<base64 de 32 bytes>"     # ver abajo cómo generarla
./mvnw spring-boot:run
```

Generar `JWT_SECRET_BASE64` (PowerShell):

```powershell
$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
```

### Frontend

```powershell
cd tienda-frontend
npm install
ng serve --open        # http://localhost:4200
```

> Las cuentas `admin` y `user` solo existen con el perfil `lab` y **no se versionan contraseñas**:
> se leen de `LAB_ADMIN_PASSWORD` / `LAB_USER_PASSWORD` o se generan al azar.

## Pruebas automatizadas

```powershell
cd tienda;          ./mvnw clean test       # 15 pruebas: seguridad, validaciones, rollback
cd tienda-frontend; ng test --watch=false   # 6 pruebas: ProductoService + authInterceptor
cd tienda-frontend; ng build
```

## Matriz de pruebas (guía §8)

| ID | Escenario | Verificado en |
|----|-----------|---------------|
| P01 | Login correcto → 200 + JWT + perfil | `ApiSecurityIntegrationTest` |
| P02 | Clave incorrecta → 401 `CREDENCIALES_INVALIDAS` | `ApiSecurityIntegrationTest` |
| P03 | USER lista productos → 200 | `ApiSecurityIntegrationTest` |
| P04 | Rango `min=400&max=600` filtra por JPQL | `ApiSecurityIntegrationTest` |
| P05 | ADMIN crea producto → 201 | `ApiSecurityIntegrationTest` |
| P06 | Nombre vacío → 400 `VALIDACION` (y el formulario Angular no envía el POST) | backend + `producto-nuevo.ts` |
| P07 | Salida de 2 unidades reduce el stock exactamente 2 y registra el movimiento | `ApiSecurityIntegrationTest` |
| P08 | Cantidad `0`, `-3`, `2.5`, `abc` → 400 | `ApiSecurityIntegrationTest` |
| P09 | Salida mayor al stock → 409; stock e historial intactos | `ApiSecurityIntegrationTest` |
| P10 | USER intenta salida → 403, sin cambios en BD | `ApiSecurityIntegrationTest` |
| P11 | Catálogo sin token → 401 | `ApiSecurityIntegrationTest` |
| P12 | Token manipulado → 401 | `ApiSecurityIntegrationTest` |
| P13 | Ruta inexistente con JWT → 404 | `ApiSecurityIntegrationTest` |
| P14 | API apagada → error de red `status 0` con mensaje claro | `http-error.ts` (manual con el backend detenido) |
| P15 | Recargar tras login → sesión visual se pierde (token en memoria) | manual |
| P16 | Rollback: falla el INSERT del movimiento → el stock no cambia | `ProductoServiceTransaccionTest` |

Comprobado además con la API real corriendo (perfil `h2,lab`) mediante `curl`: login, rango, salida (200), salida excesiva (409), USER→403, resumen y preflight CORS (`Access-Control-Allow-Origin: http://localhost:4200`; un origen no permitido recibe 403).

## Evidencias

Las capturas (E1–E9 de la guía) se toman al ejecutar la aplicación y se guardan en `evidencias/` (sin mostrar el token JWT completo).

## Preguntas de comprensión

1. **¿Por qué un guard Angular no reemplaza la autorización del backend?** El guard solo mejora la navegación; cualquiera puede llamar a la API con curl/Postman. Spring Security decide con el JWT.
2. **¿Qué mirar primero ante un 403 en una operación ADMIN?** Los `roles` del JWT (`/api/auth/me`) y la regla `hasRole("ADMIN")` del endpoint.
3. **¿Por qué el stock puede cambiar entre mostrar el formulario y confirmar?** Otro usuario puede descontar en ese intervalo; por eso el backend vuelve a validar y usa `@Version`.
4. **Red (status 0) vs 401 vs 409.** 0: no hubo respuesta (API caída/CORS); 401: no autenticado; 409: estado de negocio incompatible (stock insuficiente).
5. **¿Qué permite cambiar una tabla SQL sin rediseñar Angular?** El contrato JSON con DTO (`ProductoResponse`): las entidades JPA no se exponen.
6. **¿Qué comprueba `HttpTestingController` y qué no?** Método, URL y contrato del cliente; no prueba CORS, seguridad ni la base de datos reales.
7. **¿Por qué probar transacciones fallidas?** Para demostrar que no quedan cambios parciales (P16).
8. **¿Qué debe tener un APF3 reproducible?** README, builds y pruebas verdes, sin secretos, credenciales por canal seguro y evidencias.
