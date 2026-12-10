# Laboratorio 16 – Comunicación entre Frontend y Backend

## 1. Datos generales

- **Universidad:** Universidad Tecnológica del Perú (UTP).
- **Curso:** Desarrollo Web Integrado.
- **Estudiante:** Cornelio Maturrano.
- **Semana:** 16.
- **Proyecto:** Tienda UTP – Módulo de diagnóstico.

## 2. Objetivo

Implementar y verificar la comunicación entre Angular y Spring Boot mediante una API REST protegida con JWT, aplicando validaciones, configuración CORS, manejo de errores HTTP e intercambio de datos JSON.

## 3. Tecnologías utilizadas

- Java 21.
- Spring Boot 4.1.1.
- Spring Security.
- Spring Data JPA.
- Angular 22.
- TypeScript.
- MySQL.
- Maven.
- JWT.
- Postman.
- Git y GitHub.

## 4. Funcionalidades implementadas

- Consulta del estado del backend.
- Envío y recepción de datos JSON.
- Validación de datos mediante Jakarta Validation.
- Validación de formularios reactivos en Angular.
- Manejo de fechas en formato ISO.
- Autenticación mediante JWT.
- Configuración CORS con origen explícito.
- Manejo de errores HTTP.
- Pruebas unitarias del frontend.
- Interfaz de diagnóstico integrada al catálogo de productos.

## 5. Arquitectura

Angular → HttpClient → Interceptor JWT → API REST Spring Boot → MySQL.

El frontend realiza solicitudes HTTP al backend, que verifica la autenticación, procesa las solicitudes y devuelve respuestas JSON.

## 6. Endpoints implementados

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/auth/login | Autenticación de usuarios |
| GET | /api/diagnostico/estado | Consultar estado del backend |
| POST | /api/diagnostico/validar | Validar datos JSON |

## 7. Configuración y ejecución

### Base de datos

Crear una base de datos MySQL denominada `tienda_lab16`.

### Backend

Ingresar a la carpeta `backend` y configurar las variables de entorno correspondientes:

- DB_PASSWORD
- JWT_SECRET
- APP_ADMIN_PASSWORD
- APP_USER_PASSWORD

Ejecutar `.\mvnw.cmd spring-boot:run`.

Servidor: http://localhost:8080

### Frontend

Ingresar a la carpeta `frontend`.

Ejecutar:

- `npm.cmd ci`
- `npm.cmd start`

Aplicación: http://localhost:4200

Iniciar sesión e ingresar al módulo Diagnóstico.

## 8. Matriz de pruebas

| ID | Escenario | Resultado esperado |
|---|---|---|
| T01 | Backend desconectado | Error de conexión |
| T02 | GET autenticado | 200 OK |
| T03 | Solicitud sin JWT | 401 Unauthorized |
| T04 | JWT inválido | 401 Unauthorized |
| T05 | POST válido | 200 OK |
| T06 | Nombre incorrecto | 400 Bad Request |
| T07 | Monto negativo | 400 Bad Request |
| T08 | Fecha incorrecta | 400 JSON_INVALIDO |
| T09 | Campo obligatorio faltante | 400 VALIDACION |
| T10 | Ruta inexistente | 404 Not Found |
| T11 | Usuario sin permisos | 403 Forbidden |
| T12 | Origen no autorizado | Rechazo CORS |
| T13 | Preflight autorizado | 200 OK |
| T14 | Pruebas unitarias Angular | 12 pruebas aprobadas |
| T15 | Compilación Angular | Exitosa |

Las validaciones de nombre y monto se probaron conjuntamente. El rechazo CORS se verificó mediante una solicitud OPTIONS con curl.

## 9. Interpretación de errores HTTP

**400 Bad Request:** Los datos enviados no cumplen el contrato o las reglas de validación del backend.

**401 Unauthorized:** La solicitud no contiene credenciales válidas o el token JWT es incorrecto.

**403 Forbidden:** El usuario no tiene los permisos necesarios para ejecutar una operación. También puede producirse un rechazo 403 durante una solicitud CORS no autorizada.

**404 Not Found:** El recurso o endpoint solicitado no existe.

## 10. Configuración CORS

Se autorizó exclusivamente el origen http://localhost:4200.

Métodos permitidos: GET, POST, PUT, PATCH, DELETE y OPTIONS.

Se comprobó mediante curl que el origen autorizado obtiene una respuesta 200 y que el origen http://localhost:4300 recibe una respuesta 403.

## 11. Resultados obtenidos

- Comunicación entre Angular y Spring Boot operativa.
- Solicitudes GET y POST exitosas.
- Validación de datos JSON.
- Conexión correcta con MySQL.
- Configuración CORS verificada.
- 12 pruebas unitarias Angular aprobadas.
- Compilación exitosa del frontend.
- Generación del archivo JAR del backend.

## 12. Evidencias

Las capturas de las pruebas se almacenan en la carpeta `evidencias`.

No se incluyen contraseñas, claves secretas ni tokens JWT en el repositorio.

## 13. Conclusiones

El laboratorio permitió comprender la comunicación entre el frontend y el backend mediante servicios REST, identificando problemas relacionados con la conectividad, autenticación, autorización, validación de datos y configuración CORS.

La implementación del módulo de diagnóstico permitió comprobar el intercambio correcto de información entre Angular y Spring Boot, fortaleciendo la seguridad y facilitando la identificación de errores durante la integración.