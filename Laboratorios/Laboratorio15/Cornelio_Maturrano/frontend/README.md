# Laboratorio 15 - Integración Angular y Spring Boot

## Tienda UTP - Sistema de gestión de inventarios

**Estudiante:** Cornelio Maturrano  
**Curso:** Desarrollo Web

## Objetivo

Implementar una aplicación web integrada mediante Angular y Spring Boot, utilizando autenticación JWT, autorización por roles y persistencia de datos en MySQL.

## Tecnologías utilizadas

- Angular 22
- TypeScript
- SCSS
- Java 21
- Spring Boot 4.1.1
- Spring Security
- JWT
- Spring Data JPA
- MySQL
- Maven
- Postman

## Funcionalidades implementadas

- Inicio y cierre de sesión mediante JWT.
- Autorización por roles ADMIN y USER.
- Catálogo de productos.
- Búsqueda por rango de precios.
- Registro de nuevos productos.
- Registro de salidas de inventario.
- Validación de cantidades y stock disponible.
- Persistencia de movimientos de inventario.
- Panel administrativo.
- Interceptor HTTP y guards de Angular.
- Manejo de errores HTTP.
- Configuración CORS.

## Ejecución del backend

1. Iniciar el servicio MySQL.
2. Crear la base de datos `tienda_lab15`.
3. Configurar las variables de entorno requeridas para la conexión a MySQL y la autenticación JWT.
4. Ingresar a la carpeta `backend`.
5. Ejecutar `.\mvnw.cmd spring-boot:run`.

Servidor: http://localhost:8080

## Ejecución del frontend

1. Ingresar a la carpeta `frontend`.
2. Ejecutar `npm ci`.
3. Ejecutar `npm start`.

Aplicación: http://localhost:4200

## Pruebas realizadas

- Compilación de Angular exitosa.
- Seis pruebas automatizadas de Angular aprobadas.
- Empaquetado de Spring Boot exitoso.
- Autenticación con los usuarios admin y usuario.
- Validación de permisos según el rol.
- Registro de productos.
- Salida de dos unidades de inventario.
- Validación de stock insuficiente en Angular.
- Verificación de movimientos registrados en MySQL.

## Conclusión

Se logró integrar Angular con Spring Boot mediante una API REST protegida con JWT, implementando funcionalidades de gestión de inventarios, autorización por roles y persistencia de información en MySQL.