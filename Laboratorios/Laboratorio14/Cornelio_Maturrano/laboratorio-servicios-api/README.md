# Laboratorio 14 - Servicios y consumo de APIs en Angular

## Estudiante
Cornelio Maturrano

## Objetivo
Implementar una aplicación Angular que consuma una API REST mediante HttpClient, servicios, Observables y formularios reactivos.

## Tecnologías utilizadas
- Angular 22
- TypeScript
- RxJS
- HttpClient
- HTML y CSS
- JSONPlaceholder
- Vitest

## Funcionalidades implementadas
- GET: consulta de usuarios.
- POST: creación de usuarios.
- PUT: actualización completa.
- PATCH: actualización parcial del correo.
- DELETE: eliminación de usuarios.
- Validación de formularios.
- Manejo de estados de carga y errores.

## Actividades complementarias
1. Búsqueda por nombre o correo electrónico.
2. Configuración de la URL mediante environment.ts.
3. Botón PATCH para actualizar el correo.

## Ejecución del proyecto

```bash
npm ci
npm start
```

Acceder a http://localhost:4200/usuarios

## Pruebas unitarias

```bash
ng test --watch=false
```

Resultado: 2 pruebas aprobadas.

## Compilación

```bash
npm run build
```

Resultado: compilación exitosa.

## Conclusión
Se implementó correctamente una aplicación Angular que consume una API REST mediante servicios HTTP, aplicando operaciones CRUD, formularios reactivos y manejo de errores.

JSONPlaceholder simula las operaciones de escritura, por lo que las modificaciones no son permanentes.