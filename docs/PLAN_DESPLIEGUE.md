# Plan de despliegue con Docker Compose — «Mi espacio seguro»

Guía paso a paso para que cada integrante haga su parte. Al terminar, el sistema de la **carpeta raíz** se levanta con
`docker compose up -d` y se abre en `http://localhost:8088`.

> Los archivos de esta guía se adaptaron del Laboratorio 17 al proyecto raíz. **Todavía no se han ejecutado en el proyecto
> raíz**: si algo falla, copien el mensaje completo y avisen al grupo.

---

## 0. Para todos (leer primero)

### Qué vamos a construir
```
Navegador ──► frontend (Nginx :8088)  ──► backend (Spring Boot :8080) ──► db (PostgreSQL)
              entrega Angular              API REST + seguridad            volumen de datos
              y reenvía /api/*             (solo red interna)              (solo red interna)
```
- **Dockerfile:** la receta para crear una imagen.
- **Imagen:** la aplicación empaquetada con todo lo que necesita.
- **Contenedor:** una imagen en ejecución.
- **Docker Compose:** levanta los tres contenedores juntos y los conecta en una red.

### Instalar antes de empezar
1. **Docker Desktop**, y dejarlo **abierto** (si está cerrado, todos los comandos fallan).
2. **Git** y VS Code.

Comprobar en PowerShell:
```powershell
docker --version
docker compose version
```

### Acuerdos que nadie cambia sin avisar
| Cosa | Valor |
|---|---|
| Nombres de los servicios | `db`, `backend`, `frontend` |
| Puerto del backend (interno) | `8080` |
| Único puerto publicado | `127.0.0.1:8088` |
| Base de datos | `riesgo_db`, usuario `riesgo_app`, imagen `postgres:17-alpine` |
| Variables del `.env` | `DB_PASSWORD`, `JWT_SECRET_BASE64`, `GEMINI_API_KEY` (opcional) |

La URL de la API **no se toca**: el frontend ya usa `/api`.

### Reparto y orden
| Orden | Integrante | Tarea | Rama |
|---|---|---|---|
| 1 (a la vez) | Anelhi | Backend en Docker | `deploy/backend` |
| 1 (a la vez) | Eduardo | Frontend y Nginx | `deploy/frontend` |
| 1 (a la vez) | Mari | Base de datos y datos de prueba | `deploy/datos` |
| 2 | Leo | Compose, secretos e integración | `deploy/compose` |
| 3 | Natty | Pruebas, evidencias y documentación | `deploy/pruebas` |

### Pasos de Git (iguales para todos, cambiando el nombre de la rama)
```powershell
git switch main
git pull
git switch -c deploy/backend
```
...hacer los cambios...
```powershell
git status
git add <tus archivos>
git commit -m "deploy: descripcion corta de lo que hiciste"
git push -u origin deploy/backend
```
Luego abrir en GitHub un **pull request hacia `main`**, pedir una aprobación y fusionar con **Create a merge commit**.
Antes del `commit`, revisar con `git status` que **no** aparezcan `.env` ni `config/`.

---

## 1. Anelhi — Backend en Docker

**Rama:** `deploy/backend` · **Archivos nuevos (en la raíz del proyecto):** `Dockerfile`, `.dockerignore`

### Paso 1. Comprobar que el backend está sano
```powershell
.\mvnw.cmd clean verify
```
Requiere `DB_PASSWORD` y `JWT_SECRET_BASE64` en la terminal y PostgreSQL encendido. Debe terminar en `BUILD SUCCESS`.

### Paso 2. Crear `Dockerfile`
```dockerfile
# ETAPA 1: compilar con Maven + JDK 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
# Las dependencias quedan en una capa aparte: no se descargan de nuevo si el pom no cambia
RUN mvn -B -q dependency:go-offline
COPY src ./src
# Las pruebas ya se corrieron en el paso 1
RUN mvn -B -q -DskipTests package

# ETAPA 2: ejecutar solo con el JRE
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app app
COPY --from=build --chown=app:app /workspace/target/proyecto-riesgo-*.jar /app/app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

### Paso 3. Crear `.dockerignore`
```
target/
frontend/
Laboratorios/
docs/
config/
.env
.git/
.vscode/
.idea/
*.log
```
`config/` es obligatorio: ahí está la clave de Gemini y **no debe entrar en la imagen**.

### Paso 4. Probar
```powershell
docker build -t espacio-backend .
```

**Está listo si:** la construcción termina sin errores.

**Para exponer:**
- Dos etapas: la imagen final no lleva Maven ni el código fuente, pesa menos y es más segura.
- Usuario no root: si alguien vulnera la app, no tiene control total del contenedor.

---

## 2. Eduardo — Frontend y Nginx

**Rama:** `deploy/frontend` · **Archivos nuevos (en `frontend/`):** `Dockerfile`, `nginx.conf`, `.dockerignore`

### Paso 1. Comprobar que Angular compila
```powershell
cd frontend
npm ci
npm run build
```
Debe crear `frontend/dist/frontend/browser/` con un `index.html`.

### Paso 2. Crear `frontend/nginx.conf`
```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Todo lo que empiece por /api/ va al backend (proxy_pass SIN barra final)
    location /api/ {
        proxy_pass http://backend:8080;
        proxy_http_version 1.1;
        # $http_host conserva el puerto. Si se usa $host, el login responde 403
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Rutas de Angular (/comunidad, /evaluacion...): siempre devolver index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Paso 3. Crear `frontend/Dockerfile`
```dockerfile
# ETAPA 1: compilar Angular
FROM node:22-alpine AS build
WORKDIR /site
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

# ETAPA 2: servir los archivos con Nginx
FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist/frontend/browser/ /usr/share/nginx/html/
EXPOSE 80
```

### Paso 4. Crear `frontend/.dockerignore`
```
node_modules/
dist/
.angular/
.git/
.vscode/
.env
*.log
```

### Paso 5. Probar (desde la raíz)
```powershell
docker build -t espacio-frontend ./frontend
```
No intentes ejecutar este contenedor solo: Nginx busca a `backend`, que únicamente existe con Compose.

**Está listo si:** la construcción termina sin errores.

**Para exponer:**
- Reverse proxy: el navegador habla solo con Nginx y Nginx reenvía `/api` al backend. Un solo origen, sin problemas de CORS.
- `try_files`: sin él, recargar `/comunidad` daría 404 porque ese archivo no existe en el disco.

---

## 3. Mari — Base de datos y datos de prueba

**Rama:** `deploy/datos` · **Archivo a modificar:** `src/main/java/com/utp/proyectoriesgo/config/DatosSeguridadIniciales.java`

### Paso 1. Limitar las cuentas de prueba a un perfil
Agregar el import junto a los demás:
```java
import org.springframework.context.annotation.Profile;
```
Y la anotación sobre la clase (el resto no se toca):
```java
@Configuration
@Profile("lab") // admin y usuario de prueba solo existen con el perfil "lab"
public class DatosSeguridadIniciales {
```
No tocar `DatosBienestarIniciales`: los recursos de autocuidado sí deben cargarse siempre.

**Ojo:** al correr el proyecto sin Docker también hará falta el perfil para tener esas cuentas:
```powershell
$env:SPRING_PROFILES_ACTIVE = "lab"
```
Avisar de esto al equipo.

### Paso 2. Comprobar las pruebas
```powershell
.\mvnw.cmd clean test
```

### Paso 3. Entregar a Leo el servicio `db`
Ya está incluido en el `compose.yaml` de la sección 4. Revisarlo y poder explicar cada línea.

### Paso 4. Probar la persistencia y el respaldo (cuando Leo haya integrado)
```powershell
docker compose restart db backend
```
Los datos deben seguir ahí.

Crear un respaldo:
```powershell
docker compose exec db pg_dump -U riesgo_app -d riesgo_db --clean --if-exists -f /tmp/respaldo.sql
docker compose cp db:/tmp/respaldo.sql ./respaldo.sql
```
Restaurarlo:
```powershell
docker compose cp ./respaldo.sql db:/tmp/respaldo.sql
docker compose exec db psql -U riesgo_app -d riesgo_db -f /tmp/respaldo.sql
```
El archivo `respaldo.sql` contiene datos: **no subirlo a GitHub**.

**Está listo si:** los datos sobreviven al reinicio y el respaldo se puede restaurar.

**Para exponer:**
- El volumen conserva los datos aunque se reemplace el contenedor, pero **no es un respaldo**: está en la misma computadora.
- Las contraseñas de prueba son conocidas, por eso solo existen en el perfil `lab`.

---

## 4. Leo — Compose, secretos e integración

**Rama:** `deploy/compose` · **Archivos:** `compose.yaml`, `.env.example` (nuevos) y `.gitignore` (modificar). Todos en la raíz.

Empezar cuando estén fusionados los PR de Anelhi, Eduardo y Mari.

### Paso 1. Crear `compose.yaml`
```yaml
services:
  db:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: riesgo_db
      POSTGRES_USER: riesgo_app
      POSTGRES_PASSWORD: ${DB_PASSWORD:?Defina DB_PASSWORD}
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \"$$POSTGRES_USER\" -d \"$$POSTGRES_DB\""]
      interval: 10s
      timeout: 5s
      retries: 12
      start_period: 30s

  backend:
    build: .
    restart: unless-stopped
    environment:
      SPRING_PROFILES_ACTIVE: lab
      SERVER_PORT: "8080"
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/riesgo_db
      SPRING_DATASOURCE_USERNAME: riesgo_app
      DB_PASSWORD: ${DB_PASSWORD:?Defina DB_PASSWORD}
      JWT_SECRET_BASE64: ${JWT_SECRET_BASE64:?Defina JWT_SECRET_BASE64}
      GEMINI_API_KEY: ${GEMINI_API_KEY:-}
      SPRING_JPA_SHOW_SQL: "false"
    depends_on:
      db:
        condition: service_healthy
    expose:
      - "8080"

  frontend:
    build: ./frontend
    restart: unless-stopped
    ports:
      - "127.0.0.1:8088:80"
    depends_on:
      - backend

volumes:
  pg_data:
```

### Paso 2. Crear `.env.example`
```
# Copiar como .env y reemplazar los valores. El .env NO se sube a Git.
DB_PASSWORD=<una-clave-larga>
JWT_SECRET_BASE64=<base64-de-32-bytes>
GEMINI_API_KEY=
```

### Paso 3. Agregar al final de `.gitignore`
```
### Secretos del despliegue ###
.env
respaldo.sql
```

### Paso 4. Crear tu `.env`
```powershell
Copy-Item .env.example .env
```
Generar la clave JWT y pegarla en `.env`:
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### Paso 5. Levantar
```powershell
docker compose config --quiet
docker compose build
docker compose up -d
docker compose ps
```
`db` debe aparecer como `healthy`. Abrir `http://localhost:8088`.

Si algo falla:
```powershell
docker compose logs --tail=80 backend
docker compose logs --tail=80 frontend
docker compose logs --tail=80 db
```

**Está listo si:** los tres servicios están arriba y se puede iniciar sesión en `:8088`.

**Para exponer:**
- Solo se publica un puerto; la API y la base de datos no son accesibles desde fuera.
- `depends_on` con `service_healthy` evita que el backend arranque antes que la base.
- Los secretos van en variables de entorno, nunca en el código.

---

## 5. Natty — Pruebas, evidencias y documentación

**Rama:** `deploy/pruebas` · **Entregables:** `docs/DESPLIEGUE.md`, capturas en `docs/evidencias/` y diapositivas.

### Paso 1. Levantar el sistema
Después del PR de Leo: `git pull`, crear el `.env` (sección 4, paso 4) y `docker compose up -d --build`.

### Paso 2. Probar y capturar
| # | Qué hacer | Resultado esperado |
|---|---|---|
| 1 | `docker compose ps` | Tres servicios arriba, `db` healthy |
| 2 | Abrir `http://localhost:8088` | Carga el login |
| 3 | `curl.exe -i http://localhost:8088/api/mi/evaluaciones` | 401 |
| 4 | Entrar con la cuenta de usuaria normal | Entra a Inicio |
| 5 | Con F12 → Network, mirar las peticiones | Van a `localhost:8088/api/...` |
| 6 | Como usuaria normal, revisar el menú | No aparece Moderación |
| 7 | Hacer una evaluación completa | Muestra el resultado |
| 8 | Publicar, reaccionar y comentar en Comunidad | Se guarda |
| 9 | Entrar como administradora y abrir Moderación | Se ven los reportes |
| 10 | Estar en `/comunidad` y pulsar F5 | No sale 404 |
| 11 | `docker compose restart` y volver a entrar | Los datos siguen |
| 12 | `docker compose stop backend` e intentar entrar | Mensaje de error (502) |
| 13 | `docker compose start backend` | Vuelve a funcionar |
| 14 | Escribir al asistente | Responde, o avisa que no está configurado |

Las cuentas de prueba están en `DatosSeguridadIniciales.java`. En las capturas **no** mostrar contraseñas, tokens ni el `.env`.

Para el 403: copiar el token de una usuaria normal desde F12 y llamar a `/api/admin/comunidad/reportes`
con la cabecera `Authorization: Bearer ...`.

### Paso 3. Escribir `docs/DESPLIEGUE.md`
Con estas secciones: requisitos, cómo crear el `.env`, comandos para levantar y detener, tabla de pruebas con resultados
reales, problemas encontrados y cómo se resolvieron.

**Está listo si:** otra persona levanta el sistema siguiendo solo ese documento.

**Para exponer:**
- 401: sin sesión. 403: con sesión pero sin permiso. 404: la ruta no existe. 502: Nginx no logra hablar con el backend.

---

## 6. Problemas comunes
| Mensaje o síntoma | Causa | Solución |
|---|---|---|
| `failed to connect to the docker API` | Docker Desktop cerrado | Abrirlo y esperar |
| `Defina DB_PASSWORD` | Falta el `.env` | Crearlo en la raíz |
| `port is already allocated` | El 8088 está ocupado | Cerrar lo que lo usa |
| Página en blanco | Ruta de `COPY` equivocada | Revisar `dist/frontend/browser` |
| 404 al recargar | Falta `try_files` | Revisar `nginx.conf` |
| 403 al iniciar sesión | Falta `Host $http_host` | Revisar `nginx.conf` |
| 502 Bad Gateway | Backend caído o aún arrancando | `docker compose logs backend` |
| `password authentication failed` | Se cambió `DB_PASSWORD` con el volumen ya creado | Volver a la clave anterior |
| Cambios que no se ven | Imagen antigua | `docker compose up -d --build` |

## 7. El día de la presentación
- [ ] Docker Desktop abierto y las imágenes ya construidas (no depender del internet del aula; el asistente sí lo necesita).
- [ ] `.env` presente en la computadora que se usará.
- [ ] Sistema probado ese mismo día con `docker compose up -d`.
- [ ] Cada integrante puede explicar su sección.
- [ ] Para apagar: `docker compose stop`. **Nunca `docker compose down -v`**, borra la base de datos.
- [ ] El perfil `lab` es solo para esta demostración local, no para publicar en internet.
