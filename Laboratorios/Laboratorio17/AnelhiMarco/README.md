# Laboratorio 17 · Despliegue web de Tienda UTP · Anelhi Marco

Esta práctica prepara el despliegue del Laboratorio 16 a partir del commit `29b7a33`. Nginx sirve el build de Angular en `http://localhost:8088` y envía `/api/*` a Spring Boot. Spring Boot valida el JWT y los roles y se conecta a PostgreSQL con una cuenta de aplicación sin privilegios de superusuario. El PostgreSQL del laboratorio usa su propio volumen.

## Estructura

```text
AnelhiMarco/
├── compose.yaml
├── .env.example
├── db/01-rol-aplicacion.sql
├── tienda/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
├── tienda-frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
└── evidencias/
```

Los Dockerfiles usan etapas de compilación y ejecución independientes. El backend se ejecuta con un usuario no root. Nginx entrega archivos estáticos y resuelve las URL internas de Angular mediante `try_files`. El proxy conserva `/api` y reemplaza las cabeceras reenviadas con valores del servidor. Solo Nginx publica un puerto en el anfitrión. La base de datos está en una red privada y el backend espera su comprobación de salud.

## Ejecutar con Docker Compose

Requiere [Docker Desktop con motor de contenedores Linux](https://docs.docker.com/desktop/setup/install/windows-install/) o Docker Engine y el complemento Compose. Desde la carpeta que contiene `compose.yaml`, copia la plantilla y completa `.env` con cinco valores ficticios para el laboratorio.

```powershell
Copy-Item .env.example .env
code .env
```

Usa claves distintas para PostgreSQL y las cuentas didácticas. Genera `JWT_SECRET_BASE64` con el siguiente comando de PowerShell y guarda el valor solo en `.env`.

```powershell
$bytes = [byte[]]::new(32)
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
[Convert]::ToBase64String($bytes)
```

Inicia el proyecto y comprueba el estado.

```powershell
docker compose config --quiet
docker compose build
docker compose up -d --wait
docker compose ps
docker compose exec frontend nginx -t
```

Abre [Tienda UTP](http://localhost:8088). La cuenta `usuario` usa `LAB_USER_PASSWORD` y la cuenta `admin` usa `LAB_ADMIN_PASSWORD`. Ambas se crean solo con el perfil `lab`. Si reutilizas el volumen, las cuentas conservan sus claves originales. La inicialización de PostgreSQL también se ejecuta una sola vez por volumen.

```powershell
curl.exe -I http://localhost:8088/
curl.exe -i http://localhost:8088/api/productos
```

La portada debería responder 200 y el catálogo debería responder 401 cuando la solicitud carece de JWT. En Chrome abre **Network → Fetch/XHR** y verifica que la solicitud autenticada se haga a `http://localhost:8088/api/productos`. Oculta el valor de Authorization antes de tomar capturas.

## Construcción independiente

Para el backend se requiere Java 25. Para Angular, usa una versión de Node compatible con Angular 22. Los builds nativos se verificaron con Java 25.0.4 y Node 24.22.0. La imagen de Angular fija Node 22.22.3 y el árbol de dependencias se fija con `package-lock.json`. [Versiones compatibles de Angular](https://angular.dev/reference/versions)

```powershell
Set-Location tienda
& './mvnw.cmd' clean verify
Set-Location ../tienda-frontend
npm.cmd ci
npm.cmd test -- --watch=false
npm.cmd run build -- --configuration production
```

El JAR queda en `tienda/target` y la SPA queda en `tienda-frontend/dist/frontend/browser`. En esta máquina se verificaron con Nginx 1.28.3 para Windows y una instancia PostgreSQL 18.6 temporal. Consulta la [matriz, capturas y limitaciones de ejecución](evidencias/README.md).

### Validación nativa en Windows

Con los builds existentes, una base PostgreSQL vacía llamada `tienda_lab17` y [Nginx para Windows](https://nginx.org/en/docs/windows.html), también se puede demostrar el proxy sin Compose. Usa una cuenta con permiso para crear las tablas de esa base de laboratorio. Desde la carpeta de la entrega, inicia el JAR en una terminal PowerShell 7.

```powershell
$env:SPRING_PROFILES_ACTIVE = 'lab'
$env:LAB17_DB_USER = Read-Host 'Usuario de la base de laboratorio'
$env:LAB17_DB_PASSWORD = Read-Host 'Contraseña de PostgreSQL' -MaskInput
$env:LAB17_JWT_SECRET_BASE64 = [Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
$env:LAB17_DEMO_USER_PASSWORD = Read-Host 'Clave ficticia de usuario' -MaskInput
$env:LAB17_DEMO_ADMIN_PASSWORD = Read-Host 'Clave ficticia de admin' -MaskInput
java -jar ./tienda/target/tienda-utp-laboratorio17-0.0.1-SNAPSHOT.jar
```

En otra terminal, apunta el script a la carpeta donde descomprimiste Nginx. El script prepara la configuración de Windows dentro de `target` y sirve el build en `localhost:8088`. Para detenerlo, agrega `-Accion Detener`.

```powershell
& './scripts/nginx-local.ps1' -NginxExe 'C:/ruta/nginx-1.28.3/nginx.exe'
```

## Operación y recuperación

| Síntoma | Comprobación |
| --- | --- |
| 401 al consultar el catálogo | Verifica que haya sesión y que el JWT se haya firmado con la clave vigente. |
| 403 al registrar una salida | Confirma el rol. USER solo puede consultar el inventario. |
| 404 al recargar una ruta interna | Revisa el fallback Angular en `nginx.conf`. Un 404 en `/api` requiere revisar la ruta y el proxy. |
| 502 en Nginx | Comprueba el estado de Spring Boot y sus logs. Cuando se recupere, usa Reintentar en Angular. |
| Error de conexión a PostgreSQL | Revisa el healthcheck, las claves iniciales del volumen y `docker compose logs db`. |
| Falla marcada como CORS | Revisa que la SPA use `/api` en el mismo origen y evita llamar al puerto interno. |

```powershell
docker compose logs --tail=80 backend frontend db
docker compose restart backend
docker compose restart db
docker compose ps
```

Para demostrar persistencia, crea un producto y una salida como ADMIN. Reinicia los servicios y comprueba que permanecen el stock y el movimiento. Los reinicios preservan el volumen. Un respaldo debe guardarse fuera de ese volumen y probarse en una base separada.

El siguiente respaldo queda en la carpeta local ignorada por Git.

```powershell
New-Item -ItemType Directory -Path respaldos -Force
docker compose exec -T db pg_dump -U postgres -d tienda_lab17 -Fc --file=/tmp/tienda_lab17.dump
docker compose cp db:/tmp/tienda_lab17.dump ./respaldos/tienda_lab17.dump
```

Para el desafío del frontend, modifica el mensaje de bienvenida y recompila solo ese servicio. La API y la base de datos continúan con las mismas versiones y datos.

```powershell
docker compose build frontend
docker compose up -d --no-deps frontend
```

## De local a la nube

| Alternativa | Responsabilidad del equipo |
| --- | --- |
| VM con Nginx o Apache | Administrar el sistema, TLS, el proxy, actualizaciones y respaldos. |
| PaaS o contenedores gestionados | Mantener la versión, los secretos, los controles de acceso y las verificaciones de despliegue. |
| Kubernetes | Definir servicios, red, almacenamiento, probes, secretos y políticas de recuperación. |
| CDN y API gestionada | Configurar el origen público, la conectividad y CORS si los orígenes difieren. |

Antes de un despliegue público, configurar dominio y HTTPS, mantener API y base de datos privadas, desactivar el perfil `lab` y aprovisionar cuentas y secretos mediante mecanismos gestionados. Usar migraciones controladas en lugar de DDL automático, respaldos con restauración probada y monitoreo de disponibilidad, latencia, errores y uso de la base de datos. Registrar versiones de imágenes para poder revertir una actualización. [Orden de arranque en Compose](https://docs.docker.com/compose/how-tos/startup-order/) · [Persistencia de PostgreSQL en Docker](https://docs.docker.com/guides/postgresql/immediate-setup-and-data-persistence/) · [Directivas de proxy Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)

## Preguntas de cierre

1. **¿Qué cambia al servir el build?** Angular se entrega como HTML, CSS y JavaScript optimizados. Nginx se ocupa de servirlos y resolver las rutas de la SPA.
2. **¿Qué hace cada servidor?** Nginx recibe HTTP y encamina la solicitud. Spring Boot autentica, aplica las reglas de inventario y persiste los cambios.
3. **¿Por qué no usar el DNS `backend` en el navegador?** Ese nombre se resuelve dentro de la red Docker. Desde la página se usa el mismo origen público y la ruta relativa `/api`.
4. **¿Un volumen equivale a un respaldo?** El volumen preserva datos al recrear contenedores. Un respaldo permite restaurarlos tras corrupción o pérdida del host.
5. **¿Qué se revisa ante CORS, 401, 403, 404 o 502?** Origen y preflight, validez del JWT, rol, mapeo de ruta y disponibilidad del upstream, respectivamente.
6. **¿Qué cambia al publicar en la nube?** Cambian el punto de entrada HTTPS, el aprovisionamiento de cuentas, la gestión de secretos, las redes y la operación.
