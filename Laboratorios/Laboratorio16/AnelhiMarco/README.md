# Laboratorio 16 · Comunicación frontend–backend · Anelhi Marco

Esta práctica continúa la [entrega del Laboratorio 15](../../Laboratorio15/AnelhiMarco). Añade un diagnóstico de integración a Tienda UTP para observar solicitudes REST, CORS, JWT, validación de JSON y fechas ISO. La operación devuelve los datos validados sin escribir en las tablas de inventario. PostgreSQL conserva las cuentas de demostración y las funciones existentes de la tienda.

## Ejecutar en VS Code

Entorno verificado: Java 25.0.4, Spring Boot 4.1.1, Angular 22.2.6, Node.js 24.22.0 y PostgreSQL 18.6. Abre esta carpeta en VS Code y usa dos terminales PowerShell 7.

En pgAdmin, conectado a PostgreSQL, crea una base llamada `tienda_lab16_anelhi` y elige como propietario la cuenta que usará el backend. Si ya existe la base dedicada, puedes reutilizarla.

En la primera terminal, desde esta carpeta, inicia el backend. Las contraseñas se ingresan en PowerShell. Las dos cuentas de demostración deben usar claves ficticias distintas de tus credenciales personales.

```powershell
$env:LAB16_DB_USER = Read-Host 'Usuario de PostgreSQL'
$env:LAB16_DB_PASSWORD = Read-Host 'Contraseña de PostgreSQL' -MaskInput
$env:LAB16_JWT_SECRET_BASE64 = [Convert]::ToBase64String(
    [System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)
)
$env:LAB16_DEMO_USER_PASSWORD = Read-Host 'Clave ficticia para usuario' -MaskInput
$env:LAB16_DEMO_ADMIN_PASSWORD = Read-Host 'Clave ficticia para admin' -MaskInput
& './mvnw.cmd' spring-boot:run '-Dspring-boot.run.profiles=demo'
```

PostgreSQL usa `127.0.0.1:5432` por defecto. Si tu instalación usa otro puerto, configura `LAB16_DB_PORT`. El perfil `demo` crea `usuario` y `admin` la primera vez. Si las cuentas ya existen, inicia sesión con las claves que usaste al crearlas. La API sirve en `http://localhost:8080/api`.

En la segunda terminal, desde la misma carpeta, inicia Angular.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd start -- --host 127.0.0.1
```

Abre [Tienda UTP](http://localhost:4200), inicia sesión y selecciona **Diagnóstico**. Usa `localhost` en el navegador. Abrir la aplicación como `127.0.0.1:4200` reproduce el caso de origen bloqueado.

## Dónde está la lógica

| Archivo | Responsabilidad |
| --- | --- |
| [IntegracionController.java](src/main/java/com/utp/semana4_api_rest/controller/IntegracionController.java) | Publicar las rutas GET y POST con DTO tipados. |
| [SolicitudIntegracion.java](src/main/java/com/utp/semana4_api_rest/dto/SolicitudIntegracion.java) | Validar nombre, monto, fecha calendario y correo opcional. |
| [ApiExceptionHandler.java](src/main/java/com/utp/semana4_api_rest/exception/ApiExceptionHandler.java) | Distinguir JSON que no puede leerse de datos que no pasan la validación. |
| [CorsConfig.java](src/main/java/com/utp/semana4_api_rest/config/CorsConfig.java) | Autorizar el origen y las cabeceras explícitas de desarrollo. |
| [IntegracionService](frontend/src/app/core/integracion.service.ts) | Enviar las solicitudes HTTP con un máximo de siete segundos de espera. |
| [Pantalla de diagnóstico](frontend/src/app/pages/diagnostico/diagnostico.ts) | Enviar el formulario, mostrar la respuesta y orientar ante errores. |

## Contrato HTTP

| Método y ruta | Autorización | Respuesta |
| --- | --- | --- |
| `POST /api/auth/login` | Pública | 200 con token temporal o 401. |
| `GET /api/diagnostico/estado` | USER o ADMIN con Bearer | 200 con `estado`, `servicio` y `fecha` ISO. |
| `POST /api/diagnostico/validar` | USER o ADMIN con Bearer | 200 con los datos y un mensaje. 400 con `codigo`, `mensaje` y `fecha` de error. |
| `GET /api/admin/resumen` | ADMIN con Bearer | 200 o 403 si el rol es USER. |

Ejemplo para el POST.

```json
{"nombre":"Prueba integral","monto":125.50,"fecha":"2026-10-01","correo":"muestra@example.test"}
```

El nombre debe tener al menos tres caracteres y el monto debe ser un número mayor o igual a 0.01. La fecha debe estar en formato `yyyy-MM-dd` y ser la de hoy o una anterior. Si se omite el correo o queda en blanco, la respuesta no lo incluye. Un correo inválido produce `VALIDACION`. Una fecha que no se puede deserializar produce `JSON_INVALIDO`.

## Verificar

Desde esta carpeta, `& './mvnw.cmd' clean package` ejecuta las pruebas de Spring Boot y genera el JAR. Desde `frontend`, `npm.cmd test -- --watch=false` ejecuta Vitest y `npm.cmd run build` genera el build de producción.

El preflight puede reproducirse con este comando. La petición principal todavía requiere un JWT válido.

```powershell
curl.exe -i -X OPTIONS http://localhost:8080/api/diagnostico/validar -H "Origin: http://localhost:4200" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: authorization,content-type"
```

Consulta la [matriz T01–T15, capturas y traza HTTP depurada](evidencias/README.md). Para repetir la inspección visual en Chrome, abre F12, elige **Network > Fetch/XHR**, entra a Diagnóstico y envía los datos de ejemplo. En **Payload** y **Response** puedes comprobar que el monto llega como número y la fecha como texto. Oculta el valor de **Authorization** antes de hacer capturas.

## Reflexión

1. **¿Por qué CORS pasa en un cliente HTTP y falla en el navegador?** El navegador compara orígenes y controla si la página puede leer la respuesta. Un cliente HTTP fuera del navegador no aplica esa política.
2. **¿Cómo distinguir un problema de red de uno de CORS?** Ambos pueden llegar a Angular con estado 0. Revisa si el servidor responde y, en Network y Console, si se bloqueó el preflight.
3. **¿Qué diferencia hay entre 401 y 403?** Un 401 indica que la solicitud no se autenticó. Un 403 puede indicar que la cuenta sí se autenticó pero carece del permiso requerido.
4. **¿En qué se diferencian serializar y tipar?** Jackson convierte entre Java y JSON durante la ejecución. TypeScript comprueba el uso de los campos durante el desarrollo.
5. **¿Por qué mantener LocalDate como texto ISO?** Una fecha calendario carece de zona horaria. Convertirla a un instante introduce desplazamientos de día al mostrarla.
6. **¿Qué confirma un POST 200?** Que el servidor aceptó el contrato y devolvió una respuesta. Se comprueban aparte los valores y sus tipos.
7. **¿Qué aporta documentar el contrato?** Permite que ambos equipos acuerden rutas, entradas, formatos y errores y los comprueben de forma independiente.
