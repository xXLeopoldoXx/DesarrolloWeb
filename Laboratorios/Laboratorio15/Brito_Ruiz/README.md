# Laboratorio 15 — Integración Angular + Spring Boot + JWT (Tienda UTP)

**Alumno:** Leopoldo Brito Ruiz · **Curso:** Desarrollo Web Integrado · **Semana 15 (APF3)**

Integración de extremo a extremo de la «Tienda UTP»: Angular 22 → API REST (Spring Boot + Spring Security JWT) → PostgreSQL.
Se parte del backend del Laboratorio 14 y se construye el frontend `tienda-frontend` con la mejora integradora de la guía:
**salida de inventario validada desde Angular**.

## Arquitectura

```
Angular 22 (http://localhost:4200)
  componente → servicio HttpClient → interceptor JWT
        │  HTTP + JSON (Authorization: Bearer …)
        ▼
Spring Boot (http://localhost:8081)
  Spring Security (JWT + CORS) → Controller → Service (@Transactional) → Repository (JPA)
        │
        ▼
PostgreSQL (productos_db)
```

> **Adaptaciones respecto de la guía.** La guía usa MySQL y el puerto 8080. Este proyecto mantiene **PostgreSQL** (como en los
> laboratorios anteriores del equipo) y el puerto **8081**, porque en esta máquina el 8080 lo ocupa Jenkins. También se compila
> con **Java 21** (la máquina no tiene JDK 25; Spring Boot 4.1 es compatible). Para usar Java 25 basta cambiar `<java.version>`.

## Qué se hizo

### Backend (a partir del Lab 14)
| Cambio | Archivo | Por qué |
|---|---|---|
| Métodos que faltaban (`buscarPorNombre`, `findByCategoriaIgnoreCase`) | `repository/ProductoRepository.java` | El Lab 14 no compilaba: el servicio los usaba pero no existían |
| `crear` con `@Transactional` (antes `readOnly = true`) y validación en el servidor | `service/ProductoService.java` | PostgreSQL rechazaba el INSERT en una transacción de solo lectura (P05) |
| `POST /api/inventario/{id}/salida?cantidad=N` | `controller/InventarioController.java` | Contrato de la guía (solo ADMIN) |
| Bloqueo pesimista al descontar stock (`SELECT … FOR UPDATE`) | `ProductoRepository.buscarParaActualizar` | Concurrencia: dos salidas simultáneas no descuentan el mismo stock |
| CORS solo para `http://localhost:4200`, dentro de la cadena de seguridad | `config/CorsConfig.java`, `SecurityConfig.java` | Angular y Spring están en orígenes distintos; nunca `*` |
| 400 claro para `cantidad` ausente/decimal o JSON mal formado | `controller/ApiExceptionHandler.java` | Antes devolvía 500 |
| Catálogo de práctica (si la tabla está vacía) | `config/DatosSeguridadIniciales.java` | Para probar sin cargar datos a mano |
| Pruebas `ProductoServiceTest` y `SeguridadInventarioTest` | `src/test/...` | Reglas de negocio, 401/403/400 y preflight CORS |

### Frontend `frontend/` (Angular 22, standalone, signals, SCSS)
```
src/app/
  app.config.ts / app.routes.ts / app.ts / app.html / app.scss
  core/auth.service.ts        token en memoria + /auth/me para perfil y roles
  core/auth.interceptor.ts    Bearer solo a nuestra API (no al login); 401 → limpia sesión
  core/auth.guards.ts         authGuard, adminGuard, invitadoGuard
  core/producto.service.ts    listar, porRango (JPQL), crear, registrarSalida, resumen
  core/http-error.ts          mensajes para 0 / 400 / 401 / 403 / 404 / 5xx
  models/modelos.ts
  pages/login · productos · producto-nuevo · admin-resumen · salida-stock (nuevo)
src/environments/environment.ts   apiUrl = http://localhost:8081/api
src/estilos/_variables.scss       variables SCSS compartidas
```

La ruta `inventario/salida/:id` está protegida con `authGuard` + `adminGuard`, pero **la seguridad real la aplica Spring Security**:
aunque alguien se salte el guard, el POST con un token de USER recibe 403.

## Cómo ejecutarlo

**1. Backend** (terminal 1, en esta carpeta):
```powershell
$env:DB_PASSWORD = "<tu-clave-de-postgres>"
$env:JWT_SECRET_BASE64 = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
.\mvnw.cmd spring-boot:run
```
Requiere PostgreSQL con la base `productos_db`. Variables opcionales: `SERVER_PORT` (8081), `CORS_ORIGINS` (http://localhost:4200).

**2. Frontend** (terminal 2):
```powershell
cd frontend
npm install
npm start          # http://localhost:4200
```

**Usuarios de laboratorio** (los crea `DatosSeguridadIniciales`, solo para práctica local): `admin` (ADMIN) y `usuario` (USER).
Las contraseñas están en ese archivo; no se deben usar fuera del entorno local.

## Pruebas automatizadas

| Proyecto | Comando | Resultado |
|---|---|---|
| Backend | `.\mvnw.cmd clean test` | **18 pruebas, 0 fallos** (`ProductoServiceTest` 7, `SeguridadInventarioTest` 10, `TiendaApplicationTests` 1 con PostgreSQL) |
| Backend | `.\mvnw.cmd -DskipTests package` | `target/tienda-0.0.1-SNAPSHOT.jar` generado |
| Frontend | `npx ng test --watch=false` | **10 pruebas, 0 fallos** (`producto.service.spec`, `auth.interceptor.spec`, `http-error.spec`) |
| Frontend | `npx ng build` | Compila sin errores |

`producto.service.spec.ts` es la prueba de la guía (HttpTestingController + Vitest): comprueba el contrato HTTP del cliente sin
levantar Spring ni la base de datos.

## Matriz de pruebas (resultados reales)

Ejecutada contra la API real con PostgreSQL (`evidencias/api/matriz-pruebas-api.sh`; salida en `matriz-pruebas-api.txt`, sin tokens).

| ID | Escenario | Esperado | Obtenido |
|---|---|---|---|
| P01 | Login correcto | 200 + JWT; perfil | ✅ 200; `/auth/me` → `admin`, `[ROLE_USER, ROLE_ADMIN]` |
| P02 | Clave incorrecta | 401 | ✅ 401 |
| P03 | USER `GET /api/productos` | 200 + lista | ✅ 200 |
| P04 | USER rango 100–1000 (JPQL) | 200 filtrado | ✅ 200: Mochila 129, Teclado 249.90, Monitor 699 |
| P05 | ADMIN crea producto válido | 201 y registro en BD | ✅ 201 (id 6, stock 10) |
| P06 | Formulario con nombre vacío | Validación visible; no sale POST | ✅ Mensajes en pantalla; Network sin POST (`06-producto-nuevo-validacion.jpg`) |
| P07 | ADMIN salida de 2 unidades | Stock baja exactamente 2 | ✅ 10 → 8 (API) y 8 → 6 (desde Angular) |
| P08 | Cantidad 0 o decimal | Rechazo en cliente y servidor | ✅ Cliente: mensaje, sin POST · Servidor: 400 y 400 |
| P09 | Salida mayor al stock | Rechazo; stock íntegro | ✅ 400 «Stock insuficiente»; 8 → 8 |
| P10 | USER invoca el POST de inventario | 403, sin cambios | ✅ 403; 8 → 8 |
| P11 | Catálogo sin token | 401 | ✅ 401 |
| P12 | Token manipulado | 401 | ✅ 401 (y en Angular el interceptor cierra la sesión) |
| P13 | Ruta inexistente | 404 | ✅ 404 |
| P14 | Backend apagado | Error de red 0 con mensaje | ✅ «No hay conexión con la API…» (`08-api-apagada.jpg`) |
| P15 | Recargar tras login | La sesión puede desaparecer | ✅ Vuelve al login (token solo en memoria) |
| P16 | Rollback provocado | Sin cambio parcial | ✅ 500 simulado; stock 8 → 8 y sin movimiento nuevo |
| — | USER `GET /api/admin/resumen` | 403 | ✅ 403 |
| — | Preflight CORS desde :4200 / desde otro origen | Permitido / bloqueado | ✅ 200 con `Access-Control-Allow-Origin: http://localhost:4200` / 403 |

## Evidencias (`evidencias/`)
| Archivo | Qué demuestra |
|---|---|
| `frontend/01-login.jpg` | Pantalla de login |
| `frontend/02-catalogo-admin.jpg` | Catálogo con acciones de ADMIN |
| `frontend/03-salida-validacion-decimal.jpg` | La salida con 1.5 se rechaza antes de enviar |
| `frontend/04-catalogo-tras-salida.jpg` | Stock de «Audifonos de prueba» de 8 a 6 tras la salida |
| `frontend/05-indicadores-admin.jpg` | Panel ADMIN (`/api/admin/resumen`) |
| `frontend/06-producto-nuevo-validacion.jpg` | Validación del formulario sin request |
| `frontend/07-user-filtro-jpql-solo-lectura.jpg` | USER: filtro por rango y «Solo lectura» |
| `frontend/08-api-apagada.jpg` | Mensaje claro con el backend detenido |
| `api/matriz-pruebas-api.txt` | Resultados de P01–P16 contra la API real |

## Quality Gate APF3
- [x] `ng build` sin errores y `mvn clean test` / `package` correctos.
- [x] Contratos de la API y modelos TypeScript con los mismos nombres y tipos.
- [x] JWT solo hacia nuestra API; nunca en el repositorio ni en capturas.
- [x] Funciones de ADMIN protegidas en Angular **y** en el backend.
- [x] Operación válida persistida; operación fallida sin cambios parciales (P09, P16).
- [x] Mensajes comprensibles para 400 / 401 / 403 / 404 / error de red.
- [x] Pruebas positivas, negativas y automatizadas reproducibles.
- [x] Sin secretos en el código: la clave de la BD y la del JWT vienen de variables de entorno.

## Preguntas de comprensión
1. **¿Por qué un guard no reemplaza la autorización del backend?** El guard corre en el navegador del usuario y se puede saltar
   (Postman, consola, otra app). Solo mejora la navegación; quien decide es Spring Security, que valida el JWT y el rol en cada petición.
2. **¿Qué inspeccionar primero ante un 403 en una operación ADMIN?** Los roles del token (`/auth/me` o el claim `roles`) y la regla del
   endpoint en `SecurityConfig` (`/api/inventario/** → hasRole("ADMIN")`). Un 403 significa autenticado pero sin permiso.
3. **¿Por qué el stock puede cambiar entre mostrar el formulario y confirmar?** Otro administrador puede registrar una salida en ese
   intervalo. Por eso el backend vuelve a validar y bloquea la fila durante la transacción.
4. **Status 0 vs 401 vs 409.** 0: no hubo respuesta HTTP (backend caído, red o CORS). 401: el servidor respondió, pero el token falta o no
   es válido. 409: petición válida que choca con el estado del negocio.
5. **¿Qué permite cambiar una tabla SQL sin rediseñar Angular?** El contrato REST (DTO/JSON) y la capa JPA: Angular solo conoce el JSON.
6. **¿Qué comprueba HttpTestingController y qué no?** Comprueba método, URL, parámetros y cuerpo que arma el servicio. No comprueba
   que el backend exista, la seguridad real, CORS ni la base de datos.
7. **¿Por qué probar transacciones fallidas?** Para demostrar que no quedan cambios parciales (stock descontado sin movimiento o al revés).
8. **¿Qué hace reproducible un APF3?** README con pasos y versiones, variables de entorno documentadas sin secretos, datos de prueba,
   pruebas automatizadas que pasan y evidencias de resultados.
