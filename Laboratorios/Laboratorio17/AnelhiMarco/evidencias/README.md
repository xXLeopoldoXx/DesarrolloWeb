# Evidencias del Laboratorio 17

Verificación del 3 de diciembre de 2026. Se usaron Chrome, Nginx 1.28.3 para Windows, un JAR ejecutable de Spring Boot y PostgreSQL 18.6 temporal. Las cuentas, contraseñas y productos de la prueba eran ficticios. [Traza HTTP depurada](traza-http.json)

## Construcción y configuración

| Comprobación | Resultado |
| --- | --- |
| `mvn clean verify` | JAR creado, 32 pruebas aprobadas. |
| `npm test -- --watch=false` | 9 pruebas aprobadas. |
| `npm run build -- --configuration production` | Bundle de producción generado en `dist/frontend/browser`. Se compiló una versión inicial y otra con el nuevo mensaje de bienvenida. |
| `nginx -t` | Sintaxis aprobada para el archivo de Compose y la adaptación nativa. |
| `docker compose config --quiet` | Configuración válida con Compose v2.40.3. Solo `frontend` publica `127.0.0.1:8088`. PostgreSQL tiene un volumen y una red interna. |
| Imágenes base | Los cinco tags de los Dockerfiles y de Compose respondieron 200 en Docker Hub. |
| `docker compose build`, `up` y `ps` | Pendientes del motor de contenedores. Windows no tenía Docker Engine ni WSL configurado y la consulta `ps` falló porque no existía la tubería `docker_engine`. |
| Script de Nginx portátil | Se comprobó el inicio, `GET /login` con 200 y la parada controlada. |

La prueba nativa usó el mismo archivo Nginx con cambios temporales para Windows en puerto, raíz de archivos y resolución del backend. La sincronización de DNS del upstream y el arranque de los contenedores quedan para comprobar con Docker Engine.

## Casos de aceptación

| ID | Escenario | Esperado | Observado en Nginx nativo |
| --- | --- | --- | --- |
| P01 | Abrir el portal | 200 y Angular visible | `GET /` respondió 200 en `localhost:8088` y Chrome abrió la pantalla de acceso. |
| P02 | Catálogo sin JWT | 401 | Spring Boot devolvió 401 a través del proxy. |
| P03 | Login válido | 200 con JWT utilizable | Chrome inició sesión. El token permitió consultar el perfil ADMIN. |
| P04 | Consultar como USER | 200 y catálogo visible | El catálogo mostró el producto. Los controles administrativos no estaban disponibles para USER. |
| P05 | USER intenta descontar stock | 403 y datos intactos | 403. PostgreSQL conservó stock 10 y cero movimientos. |
| P06 | ADMIN registra salida | Stock y movimiento consistentes | Angular creó el producto, luego retiró dos unidades. Spring devolvió 200 y SQL confirmó stock 8 y un movimiento SALIDA de 2. |
| P07 | Retiro mayor al stock | Conflicto, datos intactos | 409. PostgreSQL conservó stock 8 y el mismo movimiento. |
| P08 | Solicitar ruta interna de Angular | 200 y carga de la SPA | `/inventario/salida/1` respondió con `index.html`. Tras la recarga Angular redirigió a login porque el JWT vive en memoria. |
| P09 | Reiniciar los servicios | Datos persistentes | Se reiniciaron el JAR y PostgreSQL usando el mismo directorio de datos temporal. Permanecieron stock 8 y un movimiento. El reinicio con volumen de Docker queda pendiente. |
| P10 | Consultar API desde el portal | Mismo origen y JWT | Chrome solicitó `http://localhost:8088/api/productos` con Bearer. Se guardó solo la presencia de la cabecera. |
| P11 | Detener el backend | 502 y aviso claro | Nginx devolvió 502. Angular mostró el aviso de conexión. El catálogo respondió otra vez al iniciar Spring Boot. |
| P12 | Usar un JWT inválido | 401 y datos intactos | La salida fue rechazada con 401. SQL conservó stock 8 y un movimiento. |

También se comprobó que el rol PostgreSQL de la aplicación tenía permisos de esquema y carecía de privilegios de superusuario. Después de reemplazar los archivos estáticos, la etiqueta **Versión de laboratorio 17** apareció en Chrome y los procesos de Spring Boot y PostgreSQL conservaron sus identificadores y datos.

## Capturas

1. [Catálogo y stock después de la salida](frontend/01-catalogo-stock.png)
2. [Aviso de Angular cuando Nginx recibe un 502](frontend/02-backend-apagado.png)
3. [Pantalla de acceso tras actualizar solo el frontend](frontend/03-login-version17.png)
