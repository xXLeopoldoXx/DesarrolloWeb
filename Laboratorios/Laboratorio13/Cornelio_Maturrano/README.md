# Laboratorio 13 - Formularios en Angular

## 1. Descripción

Implementación de formularios basados en plantilla y formularios reactivos utilizando Angular, con validaciones personalizadas, campos dinámicos e integración con una API REST desarrollada en Spring Boot.

## 2. Tecnologías utilizadas

- Angular 22
- TypeScript
- HTML y CSS
- Node.js y npm
- Java 21
- Spring Boot
- Maven Wrapper
- Postman
- Vitest

## 3. Funcionalidades implementadas

### Formulario basado en plantilla

- Registro de datos de contacto.
- Validación de campos obligatorios.
- Validación de correo electrónico.
- Mensajes de error y confirmación.
- Limpieza del formulario.

### Formulario reactivo

- Validaciones mediante FormBuilder y Validators.
- Validación de edad mínima.
- Validación de contraseñas.
- Confirmación de contraseñas iguales.
- Registro dinámico de habilidades mediante FormArray.
- Aceptación de términos y condiciones.

## 4. Actividades complementarias

### Actividad 1: Validación del DNI

Se implementó un campo obligatorio que acepta exactamente ocho dígitos.

### Actividad 2: Correo universitario

Se desarrolló un validador personalizado para aceptar correos con el dominio @utp.edu.pe.

### Actividad 3: Direcciones dinámicas

Se implementó un FormArray de direcciones que permite agregar y eliminar grupos con los siguientes campos:

- Departamento.
- Provincia.
- Dirección.

### Actividad 4: Integración con Spring Boot

Se implementó un servicio Angular mediante HttpClient para enviar los datos del formulario a una API REST.

El backend realiza validaciones mediante Jakarta Validation y devuelve respuestas HTTP según el resultado de la solicitud.

## 5. Endpoint REST

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | /api/registros | Validar y procesar un registro |

Respuestas:

- HTTP 201: Registro procesado correctamente.
- HTTP 400: Error de validación.

El frontend también muestra mensajes cuando no puede conectarse con el servidor.

El backend no utiliza una base de datos ni almacena las contraseñas.

## 6. Ejecución del proyecto

### Backend

Desde la carpeta backend-registro:

```powershell
.\mvnw.cmd spring-boot:run
```

Servidor:

http://localhost:8080

### Frontend

Desde la carpeta laboratorio-formularios:

```powershell
npm.cmd install
ng.cmd serve
```

Aplicación:

http://localhost:4200

## 7. Pruebas realizadas

| Proyecto | Pruebas exitosas | Pruebas fallidas |
|----------|-----------------|------------------|
| Angular | 2 | 0 |
| Spring Boot | 1 | 0 |
| Total | 3 | 0 |

Las validaciones de formularios y la integración REST también fueron verificadas manualmente mediante el navegador y Postman.

### Ejecutar pruebas de Angular

```powershell
ng.cmd test --watch=false
```

### Ejecutar pruebas de Spring Boot

```powershell
.\mvnw.cmd test
```

## 8. Compilación

### Angular

```powershell
npm.cmd run build
```

### Spring Boot

```powershell
.\mvnw.cmd clean package
```

## 9. Conclusión

El laboratorio permitió aplicar formularios basados en plantilla y formularios reactivos, validadores personalizados, estructuras dinámicas mediante FormArray y comunicación entre Angular y Spring Boot utilizando servicios REST.
