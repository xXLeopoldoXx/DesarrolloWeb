# Laboratorio 17 — Despliegue de aplicaciones web (Tienda UTP)

**Alumno:** Leopoldo Brito Ruiz · **Curso:** Desarrollo Web Integrado · **Semana 17**

Despliegue local de la Tienda UTP (Labs 15–16) con **Nginx** como servidor web y reverse proxy, **Docker Compose** con tres servicios
y datos persistentes, accesible en `http://localhost:8088`.

```
Navegador ──► Nginx :8088 (Angular estático + proxy /api/*) ──► Spring Boot :8080 (red interna) ──► PostgreSQL (volumen)
```
Solo Nginx publica un puerto en el equipo anfitrión; la API y la base de datos quedan dentro de la red de Docker.

> **Adaptaciones respecto de la guía:** PostgreSQL 17 en lugar de MySQL 8.4 (misma base de datos que los labs anteriores) y Java 21
> (versión del `pom.xml`; la máquina no tiene JDK 25). Dentro del contenedor la API escucha en 8080, como en la guía.

## Archivos del despliegue
```
Laboratorio17/Brito_Ruiz/
├── Dockerfile            # backend: Maven + JDK 21 → JRE 21, usuario no root
├── .dockerignore         # excluye frontend/, target/, .env
├── compose.yaml          # db (postgres:17) + backend + frontend (127.0.0.1:8088)
├── .env.example          # plantilla; el .env real NO se versiona
├── .gitignore            # incluye .env
├── src/ … pom.xml        # backend (Labs 15–16)
└── frontend/
    ├── Dockerfile        # Node 22 compila Angular → Nginx 1.28 sirve dist/tienda-frontend/browser
    ├── nginx.conf        # /api/ → http://backend:8080 (sin barra final) y fallback SPA con try_files
    ├── .dockerignore
    └── proxy.conf.json   # en desarrollo, ng serve reenvía /api a localhost:8081
```

## Cambios en el código
| Cambio | Archivo | Motivo |
|---|---|---|
| `apiUrl: '/api'` (relativa) | `frontend/src/environments/environment.ts` | El navegador solo conoce `localhost:8088`; nunca `backend:8080` ni `localhost:8081` |
| `proxyConfig` en `ng serve` | `frontend/angular.json` + `proxy.conf.json` | Con la URL relativa, el desarrollo local sigue funcionando |
| `@Profile("lab")` | `config/DatosSeguridadIniciales.java` | Cuentas y catálogo de práctica solo con el perfil `lab` (activo en Compose, nunca en un servidor público) |
| Mensaje para 502/503/504 | `frontend/src/app/core/http-error.ts` | Si Nginx no alcanza a Spring Boot, el usuario ve un mensaje claro |
| Etiqueta «versión de laboratorio 17» | `pages/login` | Desafío individual (reconstruir solo el frontend) |

## Cómo desplegar
Desde esta carpeta (`Laboratorio17/Brito_Ruiz`):

```powershell
# 1. Crear el .env a partir de la plantilla y poner valores propios
Copy-Item .env.example .env
#    JWT: [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# 2. Validar y construir
docker compose config --quiet
docker compose build

# 3. Levantar
docker compose up -d
docker compose ps          # db debe estar "healthy"

# 4. Abrir http://localhost:8088
```

Diagnóstico y operación:
```powershell
docker compose logs --tail=80 backend
docker compose logs --tail=80 frontend
docker compose exec frontend nginx -t
curl -I http://localhost:8088/
curl -i http://localhost:8088/api/productos     # sin token: 401
docker compose restart backend                  # los datos siguen en el volumen pg_data
docker compose stop ; docker compose start      # NO usar "down -v": borra el volumen
```

Desafío individual (solo frontend):
```powershell
docker compose build frontend
docker compose up -d frontend
```
No hace falta reconstruir la base de datos: la imagen de PostgreSQL y el volumen no cambian, y el backend sigue igual.

## Matriz mínima de aceptación (a ejecutar tras `docker compose up -d`)
| ID | Escenario | Esperado |
|---|---|---|
| P01 | Abrir `/` en 8088 | 200 + Angular |
| P02 | `GET /api/productos` sin JWT | 401 |
| P03 | Login válido | 200 y token firmado |
| P04 | USER lista productos | 200 y JSON |
| P05 | USER intenta salida de inventario | 403, sin escritura |
| P06 | ADMIN registra salida válida | 200; baja el stock |
| P07 | Salida superior al stock | Error de negocio, sin cambio parcial |
| P08 | Recargar una ruta Angular interna (F5) | SPA visible, sin 404 de Nginx |
| P09 | Reiniciar el backend | Los datos permanecen |
| P10 | El frontend no conoce localhost:8080 | Peticiones relativas `/api` |
| P11 | Backend fuera de servicio | 502 y mensaje de error |
| P12 | JWT vencido o modificado | 401 |

## Incidentes frecuentes
| Síntoma | Causa probable | Solución |
|---|---|---|
| Página en blanco | `COPY` de `dist` erróneo | Revisar `dist/tienda-frontend/browser` |
| 404 al refrescar | Falta el fallback SPA | `try_files $uri $uri/ /index.html` |
| 502 Bad Gateway | Spring caído o nombre de servicio incorrecto | `docker compose logs backend` |
| 404 en `/api` | `proxy_pass` con barra final | Usar `proxy_pass http://backend:8080;` |
| CORS en local | El frontend conserva una URL absoluta | `apiUrl: '/api'` |
| Conexión a BD rechazada | `db` no saludable o clave distinta | `docker compose ps` y logs de `db` |
| Token anterior inválido | Se cambió `JWT_SECRET_BASE64` | Volver a iniciar sesión |

## Antes de publicar en la nube
Dominio y HTTPS con certificado válido; sin perfil `lab` ni usuarios de prueba; secretos en un gestor (no `.env`); no publicar 8080
ni 5432; TLS y copias de seguridad de la base de datos con restauración probada; logs, métricas, alertas y plan de rollback.
Un volumen de Docker **no** es un respaldo.

## Preguntas de análisis
- **¿Por qué `ng serve` no es producción?** Es un servidor de desarrollo (recompila, sin optimizar). En producción se sirven los
  archivos estáticos compilados con un servidor web como Nginx.
- **Reverse proxy vs servidor de aplicación.** Nginx recibe las peticiones, sirve los estáticos y reenvía `/api`; Spring Boot ejecuta
  la lógica de negocio y la seguridad.
- **¿Por qué el navegador no puede llamar a `http://backend:8080`?** Ese nombre solo existe en la red interna de Docker.
- **Ventaja de `/api` relativa.** Mismo origen: sin CORS, sin URL fijas por entorno y sin exponer el puerto de la API.
- **¿Por qué un volumen no es un respaldo?** Vive en el mismo equipo: si se borra o el disco falla, se pierden los datos.
- **CORS, 401, 403, 404 y 502 en DevTools.** CORS: error en consola y status 0. 401: sin token válido. 403: rol insuficiente.
  404: ruta inexistente. 502: Nginx no alcanza al backend.
- **¿Qué cambiar para una nube pública?** Lo listado en «Antes de publicar en la nube».
