# Laboratorio 17 · Despliegue de Tienda UTP con Nginx + Docker Compose

Guía: *Semana 17 – Despliegue de aplicaciones web (Nginx, Docker Compose, Spring Boot, Angular)*.
Punto de partida: el proyecto del Laboratorio 16 (`tienda/` y `tienda-frontend/`).

```
Laboratorio17/deliz_astuhuaman/        (equivale a "tienda-fullstack/" de la guía)
├── tienda/                  Backend Spring Boot  → Dockerfile + .dockerignore
├── tienda-frontend/         Angular 22           → Dockerfile + nginx.conf + .dockerignore
├── compose.yaml             db (MySQL 8.4) + backend + frontend (Nginx)
├── .env.example             plantilla de variables (el .env real NO se versiona)
├── .gitignore
└── README.md
```

## Arquitectura

```
Navegador ──► http://localhost:8088 ──► Nginx (frontend)
                                          ├─ /          archivos estáticos de Angular (try_files → index.html)
                                          └─ /api/*     proxy_pass → backend:8080  (red interna de Compose)
                                                              └─► MySQL (db:3306, volumen mysql_data)
```

- Solo `frontend` publica un puerto (`127.0.0.1:8088`). `backend` y `db` **no** tienen `ports`: solo `expose`/red interna.
- El navegador siempre llama a `/api/...` en el mismo origen → no hay CORS en producción. 401/403 siguen siendo decididos por Spring Security.

## Cambios respecto al Laboratorio 16

| Archivo | Cambio |
|---------|--------|
| `tienda-frontend/src/environments/environment.ts` | `apiUrl: '/api'` (ruta relativa; el bundle ya no contiene `localhost:8080`) |
| `tienda-frontend/proxy.conf.json` + `angular.json` | `ng serve` sigue funcionando en desarrollo: reenvía `/api` a `localhost:8080` |
| `tienda/.../DatosSeguridadIniciales` | Ya estaba restringida a los perfiles `lab`/`test`; Compose usa `SPRING_PROFILES_ACTIVE=lab`. Sin perfil `lab` no existen cuentas de prueba |
| `Dockerfile` ×2, `nginx.conf`, `.dockerignore` ×2, `compose.yaml`, `.env.example`, `.gitignore` | Nuevos (pasos 9 a 16 de la guía) |
| `tienda-frontend/src/app/app.html` | Desafío 16.1: nuevo texto de bienvenida y etiqueta «versión de laboratorio 17» |

### Diferencia deliberada con la guía
El `healthcheck` de MySQL del PDF mezcla comillas dobles dentro de una cadena YAML entre comillas dobles (el YAML queda inválido). Se reemplazó por `mysqladmin ping -h 127.0.0.1 -u$$MYSQL_USER -p$$MYSQL_PASSWORD --silent`, que hace lo mismo y es YAML válido.

## Cómo desplegar (Windows / PowerShell, desde esta carpeta)

```powershell
# 1) Variables locales (NO se versionan)
Copy-Item .env.example .env
#    edite .env: DB_PASSWORD, DB_ROOT_PASSWORD y JWT_SECRET_BASE64
$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)   # → JWT_SECRET_BASE64

# 2) Validar y construir
docker compose config --quiet
docker compose build

# 3) Levantar
docker compose up -d
docker compose ps                    # db debe quedar "healthy"
docker compose logs --tail=80 backend
```

Abrir <http://localhost:8088>. Las cuentas `admin` y `user` usan `LAB_ADMIN_PASSWORD` / `LAB_USER_PASSWORD` del `.env`; si están vacías se generan al azar y aparecen **una vez** en `docker compose logs backend`.

> **No ejecute `docker compose down -v`**: borra el volumen `mysql_data`.
> Un volumen protege frente a recrear contenedores, pero **no es un respaldo**.

Comandos operativos: `docker compose logs -f --tail=100 backend`, `docker compose exec frontend nginx -t`, `docker compose stop` / `start`, `docker compose restart backend`.

## Estado de verificación (importante)

En el equipo donde se preparó este laboratorio **no hay Docker ni MySQL instalados**, por lo que:

| Verificado ✅ / Pendiente ⏳ | Detalle |
|---|---|
| ✅ `mvn clean verify` | 27 pruebas, BUILD SUCCESS |
| ✅ `mvn -DskipTests package` | genera `target/tienda-0.0.1-SNAPSHOT.jar` (+ `.jar.original`; el `COPY *.jar` solo toma el ejecutable) |
| ✅ `npm ci` + `npm run build -- --configuration production` | salida en `dist/tienda-frontend/browser/` (coincide con el `COPY` del Dockerfile) |
| ✅ `ng test` | 8 pruebas en verde |
| ✅ Bundle sin `localhost:8080` | `apiUrl` es `/api` |
| ✅ JAR ejecutable | `java -jar` con perfil `h2,lab`: sin token → 401, login → JWT |
| ✅ `compose.yaml` | YAML válido; solo `frontend` publica puertos |
| ✅ Imágenes base | `maven:3.10-eclipse-temurin-25-noble`, `eclipse-temurin:25-jre`, `node:22.22.3-alpine`, `nginx:1.28-alpine`, `mysql:8.4` existen en Docker Hub |
| ⏳ `docker compose build/up`, Nginx, MySQL real | requieren Docker; **ejecutar los pasos de arriba y completar la matriz P01–P12** |

## Matriz mínima de aceptación (guía §12.4) — a completar al desplegar

| ID | Escenario | Esperado | Cómo comprobarlo |
|----|-----------|----------|------------------|
| P01 | Abrir `/` en 8088 | 200 + Angular | `curl -I http://localhost:8088/` |
| P02 | `GET /api/productos` sin JWT | 401 | `curl -i http://localhost:8088/api/productos` |
| P03 | Login válido | 200 + token | pantalla `/login` / DevTools |
| P04 | USER lista productos | 200 | catálogo |
| P05 | USER intenta salida | 403, sin escritura | Postman con JWT de USER |
| P06 | ADMIN registra salida válida | 200; baja el stock | `Registrar salida` |
| P07 | Salida mayor al stock | 409, sin cambio parcial | formulario / Postman |
| P08 | Recargar ruta Angular interna (F5) | SPA visible, sin 404 de Nginx | `/productos` + F5 |
| P09 | `docker compose restart backend` y `restart db` | los datos permanecen | catálogo tras reiniciar |
| P10 | Frontend no conoce `localhost:8080` | peticiones relativas `/api` | DevTools → Network |
| P11 | Backend detenido (`docker compose stop backend`) | 502 y mensaje de error | navegador |
| P12 | JWT vencido o modificado | 401 | Postman |

(Las reglas 401/403/409 y la transaccionalidad de P02/P05/P07/P12 ya están cubiertas por las pruebas automáticas del backend; lo que añade el despliegue es comprobarlas **a través de Nginx**.)

## Desafío 16.1 (actualización solo del frontend)

Se cambió el encabezado y se añadió la etiqueta «versión de laboratorio 17». Para publicarlo:

```powershell
docker compose build frontend
docker compose up -d frontend
```

**¿Por qué no se reconstruye MySQL?** Porque el cambio es solo de HTML/JS estáticos: se rehace únicamente la imagen `frontend` (Nginx). `db` y `backend` siguen corriendo con su propio contenedor y su volumen `mysql_data`; `up -d frontend` no los toca.

## Diagnóstico rápido

| Síntoma | Qué revisar |
|---------|-------------|
| 502 Bad Gateway | `docker compose logs backend`; el backend aún arranca o el nombre `backend` es incorrecto |
| 404 en `/api/...` | `proxy_pass` **sin** barra final (ya está así) |
| 404 al refrescar una ruta | `try_files $uri $uri/ /index.html` |
| 401 tras reiniciar | cambió `JWT_SECRET_BASE64` → iniciar sesión de nuevo |
| `npm ci` falla | `package-lock.json` desincronizado |
| «Defina DB_PASSWORD» | falta el `.env` |

## Preguntas de cierre

- **`ng serve` no equivale a producción:** es un servidor de desarrollo (recarga, sin optimizar); producción sirve archivos estáticos compilados con un servidor real como Nginx.
- **Reverse proxy vs servidor de aplicación:** el proxy recibe al cliente y reenvía; Spring Boot ejecuta la lógica de negocio, JWT y roles.
- **¿Por qué el navegador no puede llamar a `http://backend:8080`?** Ese nombre solo existe en la red interna de Docker.
- **Ventaja de `/api` relativo:** el mismo build funciona en cualquier host y se evita CORS.
- **Volumen ≠ respaldo:** el volumen vive en el mismo host; un respaldo real son dumps fuera de él, con restauración probada.
- **CORS, 401, 403, 404, 502 en DevTools:** CORS = bloqueo del navegador por cabeceras; 401 = sin identidad válida; 403 = sin permiso; 404 = ruta/proxy mal; 502 = Nginx no alcanza al backend.
- **Antes de publicar en la nube:** HTTPS con dominio y certificado, quitar el perfil `lab` y crear usuarios de forma segura, secretos en un gestor, TLS a MySQL con respaldos, no publicar 8080/3306, revisar CORS/CSRF, logs/alertas y rollback.
