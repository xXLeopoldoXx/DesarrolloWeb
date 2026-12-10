# Despliegue de «Mi espacio seguro» con Docker Compose

> Probado el **09/12/2026** sobre `main` (`aae63af`) con Docker 29.10.1 y Docker Compose v5.8.1 en Windows 11.
> Las 15 pruebas de la sección «Pruebas» dieron el resultado esperado.

```
Navegador ──► frontend (Nginx :8088) ──► backend (Spring Boot :8080) ──► db (PostgreSQL 17)
              entrega Angular             API REST + seguridad            volumen pg_data
              y reenvía /api/*            (solo red interna)              (solo red interna)
```

## Problemática

La violencia contra la mujer es un problema extendido en el Perú. Según la Encuesta Demográfica y de Salud Familiar
(ENDES) 2024 del INEI, el 52 % de las mujeres de 15 a 49 años sufrió alguna vez violencia por parte de su esposo o
compañero, y el 33,9 % la sufrió durante el último año.

A la agresión se suma el silencio. Entre las mujeres agredidas físicamente por su pareja, solo el 29,5 % acudió a alguna
institución, y el 44,6 % buscó ayuda en personas cercanas. Entre las razones para no pedir ayuda figuran la vergüenza
(17,9 %), el desconocimiento de los servicios (11,1 %) y el miedo a nuevas agresiones (8,9 %).

Muchas mujeres maltratadas no pueden hablar o no encuentran el valor para hacerlo. **«Mi espacio seguro»** ofrece un
primer paso discreto para pedir ayuda sin revelar la identidad. No reemplaza la denuncia ni la atención profesional.

Fuente: [Agencia Andina, 24/11/2025](https://andina.pe/agencia/noticia-inei-52-mujeres-fue-alguna-vez-victima-violencia-parte-su-esposo-o-companero-1053109.aspx).

### Formulación del problema

**Problema general:** ¿De qué manera una aplicación web privada y anónima puede facilitar que las mujeres víctimas de
violencia reconozcan su situación y busquen ayuda?

1. ¿Cómo ayudar a la usuaria a identificar las señales de riesgo en su relación?
2. ¿Cómo permitirle expresarse y pedir orientación sin revelar su identidad?
3. ¿Cómo proteger su privacidad si el agresor está cerca?
4. ¿Cómo acercarla a un plan de seguridad y a los servicios de apoyo?

## Objetivo

Desplegar «Mi espacio seguro» en contenedores, de forma reproducible, segura y verificable.

## El sistema

| Módulo | Función |
|---|---|
| Mi evaluación | Cuestionario orientativo sobre señales de riesgo |
| Mi seguridad | Plan de seguridad, personas de confianza y lugares seguros |
| Ayuda | Línea 100, 105 y servicios de apoyo |
| Bienestar | Diario personal y recursos de autocuidado |
| Comunidad | Publicaciones anónimas, reacciones, comentarios y reportes |
| Asistente | Orientación con IA (opcional, requiere `GEMINI_API_KEY`) |
| Moderación | Revisión de reportes, solo para la administradora |

## Etapas del despliegue

| Etapa | Entrega | Responsable | Rama (PR) | Archivos |
|---|---|---|---|---|
| 1. Frontend | Angular compilado y servido por Nginx 1.28, que reenvía `/api` | Minyer E. Cornelio Maturrano | `deploy/frontend` (#80) | [Dockerfile](../frontend/Dockerfile), [nginx.conf](../frontend/nginx.conf) |
| 2. Backend | Imagen de Spring Boot en dos etapas, sin usuario root | Anelhi Marcos Arias | `deploy/backend` (#81) | [Dockerfile](../Dockerfile), [.dockerignore](../.dockerignore) |
| 3. Datos | Cuentas de prueba solo con el perfil `lab` | Mari Ramos Aguilar | `deploy/datos-mari` (#82) | [DatosSeguridadIniciales.java](../src/main/java/com/utp/proyectoriesgo/config/DatosSeguridadIniciales.java) |
| 4. Integración | Los tres servicios con Compose y los secretos en `.env` | Leopoldo Brito Ruiz | `deploy/compose` (#83) | [compose.yaml](../compose.yaml), [.env.example](../.env.example) |
| 5. Pruebas | Pruebas, evidencias y este documento | Deliz Astuhuaman | `deploy/pruebas` | [evidencias/](evidencias/) |

## Requisitos

- Windows con **Docker Desktop** instalado y **abierto**.
- Git.
- No hace falta instalar Java, Maven, Node ni PostgreSQL: todo se compila y ejecuta dentro de los contenedores.
- El puerto `8088` libre. La primera construcción necesita internet.

```powershell
docker --version
docker compose version
```

## Crear el `.env`

En PowerShell, desde la raíz del proyecto. No sobrescribe un `.env` que ya exista.

```powershell
if (Test-Path .env) { 'Ya existe .env, no se toca' } else {
  function New-Clave($n) { $b = New-Object byte[] $n; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b) }
  Set-Content .env -Encoding ascii -Value "DB_PASSWORD=$((New-Clave 24) -replace '[+/=]','')", "JWT_SECRET_BASE64=$(New-Clave 32)", 'GEMINI_API_KEY='
}
```

| Variable | Para qué |
|---|---|
| `DB_PASSWORD` | Clave de PostgreSQL. No cambiarla después del primer arranque |
| `JWT_SECRET_BASE64` | Firma de las sesiones (32 bytes en Base64) |
| `GEMINI_API_KEY` | Opcional, solo para el asistente |

El `.env` **no se sube a Git**.

## Levantar, comprobar y detener

```powershell
docker compose config --quiet
docker compose up -d --build
docker compose ps                      # db debe aparecer como healthy
```

Abrir <http://localhost:8088>.

Las cuentas de prueba (`usuario` y `admin`) solo existen con el perfil `lab`; sus claves están en
`src/main/java/com/utp/proyectoriesgo/config/DatosSeguridadIniciales.java`.

```powershell
docker compose logs --tail=80 backend  # también: frontend, db
docker compose stop                    # apagar sin perder datos
docker compose start                   # volver a encender
```

> **Nunca usar `docker compose down -v`**: borra la base de datos.

## Pruebas

Las capturas están en `docs/evidencias/`, sin contraseñas, tokens ni el `.env`. Las pruebas se recorrieron con un navegador
automatizado (Microsoft Edge). Para saber qué es cada imagen:

- **01, 03 y 15:** salida real de los comandos, presentada como imagen (no es una captura de la terminal).
- **05:** registro de las peticiones del navegador; **no** es la pestaña Network de DevTools.
- **Las demás:** capturas de la aplicación. La 06 es la misma pantalla de Inicio, mirando el menú lateral.

| # | Qué hacer | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| 1 | `docker compose ps` | Tres servicios arriba, `db` healthy | ✅ `db`, `backend` y `frontend` arriba; `db` healthy | [01-compose-ps.png](evidencias/01-compose-ps.png) |
| 2 | Abrir `http://localhost:8088` | Carga el login | ✅ Carga la pantalla de inicio de sesión | [02-login.png](evidencias/02-login.png) |
| 3 | `curl.exe -i http://localhost:8088/api/mi/evaluaciones` | 401 | ✅ `HTTP/1.1 401` | [03-401.png](evidencias/03-401.png) |
| 4 | Entrar con la cuenta de usuaria normal | Entra a Inicio | ✅ Entra a Inicio | [04-inicio.png](evidencias/04-inicio.png) |
| 5 | F12 → Network | Peticiones a `localhost:8088/api/...` | ✅ Todas las peticiones van a `localhost:8088/api/...` | [05-network.png](evidencias/05-network.png) |
| 6 | Revisar el menú como usuaria normal | No aparece Moderación | ✅ El menú no muestra Moderación | [06-menu-usuaria.png](evidencias/06-menu-usuaria.png) |
| 7 | Hacer una evaluación completa | Muestra el resultado | ✅ Guarda la evaluación y muestra el resultado | [07-evaluacion.png](evidencias/07-evaluacion.png) |
| 8 | Publicar, reaccionar y comentar en Comunidad | Se guarda | ✅ Publicación, reacción y comentario guardados | [08-comunidad.png](evidencias/08-comunidad.png) |
| 9 | Entrar como administradora y abrir Moderación | Se ven los reportes | ✅ La administradora ve el reporte | [09-moderacion.png](evidencias/09-moderacion.png) |
| 10 | En `/comunidad`, pulsar F5 | No sale 404 | ✅ F5 en `/comunidad` responde 200 | [10-recarga.png](evidencias/10-recarga.png) |
| 11 | `docker compose restart` y volver a entrar | Los datos siguen | ✅ Tras `docker compose restart` la publicación sigue | [11-persistencia.png](evidencias/11-persistencia.png) |
| 12 | `docker compose stop backend` e intentar entrar | Mensaje de error (502) | ✅ El login responde 502 y la pantalla dice «No se pudo iniciar sesión.» | [12-502.png](evidencias/12-502.png) |
| 13 | `docker compose start backend` | Vuelve a funcionar | ✅ Vuelve a funcionar | [13-recuperado.png](evidencias/13-recuperado.png) |
| 14 | Escribir al asistente | Responde, o avisa que no está configurado | ✅ Avisa que no está configurado (sin `GEMINI_API_KEY`) | [14-asistente.png](evidencias/14-asistente.png) |
| 15 | Llamar a la ruta de administración con token de usuaria normal | 403 | ✅ `HTTP/1.1 403` | [15-403.png](evidencias/15-403.png) |

Para la prueba 15: copiar el token desde F12 y ejecutar (no capturar el token):

```powershell
$token = Read-Host 'Token de la usuaria normal'
curl.exe -i http://localhost:8088/api/admin/comunidad/reportes -H "Authorization: Bearer $token"
```

**Códigos:** 401 sin sesión · 403 con sesión pero sin permiso · 404 la ruta no existe · 502 Nginx no logra hablar con el backend.

### Evidencias

#### Prueba 1

- **Qué se hizo:** `docker compose ps`
- **Esperado:** Tres servicios arriba, `db` healthy
- **Obtenido:** ✅ `db`, `backend` y `frontend` arriba; `db` healthy

![Prueba 1](evidencias/01-compose-ps.png)

#### Prueba 2

- **Qué se hizo:** Abrir `http://localhost:8088`
- **Esperado:** Carga el login
- **Obtenido:** ✅ Carga la pantalla de inicio de sesión

![Prueba 2](evidencias/02-login.png)

#### Prueba 3

- **Qué se hizo:** `curl.exe -i http://localhost:8088/api/mi/evaluaciones`
- **Esperado:** 401
- **Obtenido:** ✅ `HTTP/1.1 401`

![Prueba 3](evidencias/03-401.png)

#### Prueba 4

- **Qué se hizo:** Entrar con la cuenta de usuaria normal
- **Esperado:** Entra a Inicio
- **Obtenido:** ✅ Entra a Inicio

![Prueba 4](evidencias/04-inicio.png)

#### Prueba 5

- **Qué se hizo:** F12 → Network
- **Esperado:** Peticiones a `localhost:8088/api/...`
- **Obtenido:** ✅ Todas las peticiones van a `localhost:8088/api/...`

![Prueba 5](evidencias/05-network.png)

#### Prueba 6

- **Qué se hizo:** Revisar el menú como usuaria normal
- **Esperado:** No aparece Moderación
- **Obtenido:** ✅ El menú no muestra Moderación

![Prueba 6](evidencias/06-menu-usuaria.png)

#### Prueba 7

- **Qué se hizo:** Hacer una evaluación completa
- **Esperado:** Muestra el resultado
- **Obtenido:** ✅ Guarda la evaluación y muestra el resultado

![Prueba 7](evidencias/07-evaluacion.png)

#### Prueba 8

- **Qué se hizo:** Publicar, reaccionar y comentar en Comunidad
- **Esperado:** Se guarda
- **Obtenido:** ✅ Publicación, reacción y comentario guardados

![Prueba 8](evidencias/08-comunidad.png)

#### Prueba 9

- **Qué se hizo:** Entrar como administradora y abrir Moderación
- **Esperado:** Se ven los reportes
- **Obtenido:** ✅ La administradora ve el reporte

![Prueba 9](evidencias/09-moderacion.png)

#### Prueba 10

- **Qué se hizo:** En `/comunidad`, pulsar F5
- **Esperado:** No sale 404
- **Obtenido:** ✅ F5 en `/comunidad` responde 200

![Prueba 10](evidencias/10-recarga.png)

#### Prueba 11

- **Qué se hizo:** `docker compose restart` y volver a entrar
- **Esperado:** Los datos siguen
- **Obtenido:** ✅ Tras `docker compose restart` la publicación sigue

![Prueba 11](evidencias/11-persistencia.png)

#### Prueba 12

- **Qué se hizo:** `docker compose stop backend` e intentar entrar
- **Esperado:** Mensaje de error (502)
- **Obtenido:** ✅ El login responde 502 y la pantalla dice «No se pudo iniciar sesión.»

![Prueba 12](evidencias/12-502.png)

#### Prueba 13

- **Qué se hizo:** `docker compose start backend`
- **Esperado:** Vuelve a funcionar
- **Obtenido:** ✅ Vuelve a funcionar

![Prueba 13](evidencias/13-recuperado.png)

#### Prueba 14

- **Qué se hizo:** Escribir al asistente
- **Esperado:** Responde, o avisa que no está configurado
- **Obtenido:** ✅ Avisa que no está configurado (sin `GEMINI_API_KEY`)

![Prueba 14](evidencias/14-asistente.png)

#### Prueba 15

- **Qué se hizo:** Llamar a la ruta de administración con token de usuaria normal
- **Esperado:** 403
- **Obtenido:** ✅ `HTTP/1.1 403`

![Prueba 15](evidencias/15-403.png)

## Problemas encontrados y cómo se resolvieron

### Lo que pasó en esta instalación

| Problema | Causa | Cómo se resolvió |
|---|---|---|
| `docker info` se quedaba colgado y el motor no arrancaba (`Virtual Machine Platform not enabled`) | Se instaló WSL y Docker Desktop pero faltaba reiniciar Windows | **Reiniciar** el equipo y abrir Docker Desktop |

Una vez reiniciado, `docker compose up -d --build` construyó y levantó los tres servicios al primer intento.

### Observación pendiente (no impide el despliegue)

Las fechas de evaluaciones y reportes se muestran en **hora UTC**, 5 horas adelantadas respecto a Perú (una prueba hecha el
09/12 a las 19:21 aparece como 10/12 00:21), porque los contenedores usan UTC. Conviene avisar al equipo para decidir si se
corrige en el backend o en el `compose.yaml`.

### Problemas comunes (referencia)

| Síntoma | Causa | Solución |
|---|---|---|
| `failed to connect to the docker API` | Docker Desktop cerrado | Abrirlo y esperar |
| `Defina DB_PASSWORD` | Falta el `.env` | Crearlo en la raíz (sección «Crear el `.env`») |
| `port is already allocated` | El 8088 está ocupado | Cerrar lo que lo usa |
| Página en blanco | Ruta de `COPY` equivocada | Revisar `dist/frontend/browser` |
| 404 al recargar | Falta `try_files` | Revisar `frontend/nginx.conf` |
| 403 al iniciar sesión | Falta `Host $http_host` | Revisar `frontend/nginx.conf` |
| 502 Bad Gateway | Backend caído o aún arrancando | `docker compose logs backend` |
| `password authentication failed` | Se cambió `DB_PASSWORD` con el volumen ya creado | Volver a la clave anterior |
| Cambios que no se ven | Imagen antigua | `docker compose up -d --build` |

## Seguridad

- Un solo puerto publicado, en `127.0.0.1:8088`; la API y la base de datos quedan en la red interna.
- Sesiones con JWT (HS256, 30 minutos) y contraseñas cifradas con BCrypt.
- `/api/admin/**` y `/api/evaluaciones/**` solo para la administradora.
- Secretos en variables de entorno, fuera del código y de las imágenes.

## Limitaciones

- Despliegue local, sin HTTPS ni dominio.
- Las fechas se muestran en UTC.
- El perfil `lab` usa cuentas con contraseñas conocidas: no sirve para producción.
- La restauración desde un respaldo no se probó.

## Conclusiones

- El sistema completo se levanta con Docker Compose sin instalar Java, Node ni PostgreSQL.
- El control de acceso respondió como se esperaba: 401 sin sesión y 403 sin permiso.
- Los datos se conservaron tras reiniciar y el servicio se recuperó después de detener el backend.

## Recomendaciones

- Configurar la zona horaria `America/Lima`.
- Publicar con HTTPS antes de usar datos reales.
- Retirar el perfil `lab` en producción.
- Automatizar los respaldos y probar su restauración.
