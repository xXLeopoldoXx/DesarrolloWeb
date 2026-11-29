# Laboratorio 12 - Rutas en Angular y comunicación entre componentes

## 1. Información general

- Universidad: Universidad Tecnológica del Perú (UTP)
- Curso: Desarrollo Web Integrado
- Estudiante: Minyer Cornelio Maturrano
- Semana: 12
- Proyecto: DevStore

## 2. Objetivo

Desarrollar una aplicación SPA utilizando Angular Router,
rutas parametrizadas y comunicación entre componentes
mediante input() y output().

## 3. Tecnologías utilizadas

- Angular 22
- TypeScript
- HTML
- SCSS
- Node.js
- npm
- Vitest
- Visual Studio Code
- Git y GitHub

## 4. Funcionalidades implementadas

- Navegación entre páginas sin recargar la aplicación.
- Menú de navegación con RouterLink y RouterLinkActive.
- Renderizado de componentes mediante RouterOutlet.
- Catálogo de productos con datos simulados.
- Consulta de productos mediante parámetros de ruta.
- Comunicación del padre al hijo mediante input().
- Comunicación del hijo al padre mediante output().
- Navegación programática mediante Router.navigate().
- Contador de productos favoritos.
- Manejo de rutas inexistentes mediante la ruta comodín.

## 5. Rutas implementadas

| Ruta | Descripción |
| --- | --- |
| / | Página principal |
| /productos | Catálogo de productos |
| /productos/:id | Detalle de un producto |
| /categorias | Categorías disponibles |
| ** | Página de error 404 |

## 6. Actividades de consolidación

### Reto A - Nueva ruta Categorías

Se implementó una página que muestra las categorías
únicas de los productos, utilizando Set para evitar
duplicados.

### Reto B - Tarjeta reutilizable

Se implementó destacado = input(false) para resaltar
visualmente los productos cuyo precio es mayor a S/ 1000.

### Reto C - Evento adicional

Se implementó agregarComparacion = output<number>()
para enviar el identificador del producto al componente
padre y actualizar el contador de comparación.

Se evita registrar productos duplicados.

### Reto D - Consulta directa

Se verificaron las rutas /productos/1 y /productos/999.

Ambas utilizan el componente ProductoDetalle porque
coinciden con la ruta parametrizada productos/:id.

El resultado depende de si el identificador existe
dentro de los datos simulados.

## 7. Preguntas de reflexión

### 1. ¿Cuál es la diferencia entre routerLink y href?

RouterLink permite navegar entre componentes sin recargar
toda la aplicación, mientras que href tradicional
generalmente solicita una nueva página al servidor.

### 2. ¿Qué responsabilidad cumple RouterOutlet?

Permite mostrar dinámicamente el componente asociado
a la ruta activa dentro de la aplicación.

### 3. ¿Por qué la ruta ** debe colocarse al final?

Porque captura todas las rutas que no coinciden con
las anteriores. Si se coloca al inicio, impediría
el acceso a las demás rutas.

### 4. ¿Qué ventaja ofrece input.required()?

Garantiza que el componente padre proporcione un valor
obligatorio al componente hijo, evitando que este
trabaje sin los datos necesarios.

### 5. ¿Por qué output() reduce el acoplamiento?

Porque permite que el componente hijo notifique eventos
al padre sin conocer directamente su lógica interna.
El padre decide cómo responder a dichos eventos.

### 6. ¿Cuándo conviene utilizar un parámetro de ruta?

Cuando se necesita identificar un recurso mediante
la URL, permitiendo acceder directamente a su información.

Un input se utiliza cuando el componente padre necesita
enviar información a un componente hijo.

### 7. ¿Qué parte será reemplazada por el backend?

Los datos simulados almacenados en productos.mock.ts
serán reemplazados por información obtenida mediante
servicios HTTP conectados al backend Spring Boot.

## 8. Instalación y ejecución

Instalar las dependencias:

```bash
npm install
```

Ejecutar la aplicación:

```bash
npm start
```

Ingresar a:

http://localhost:4200

## 9. Pruebas unitarias

Ejecutar:

```bash
npm test -- --watch=false
```

Resultados obtenidos:

| Componente | Pruebas exitosas |
| --- | --- |
| App | 3/3 |
| Inicio | 3/3 |
| ProductoCard | 6/6 |
| ProductoDetalle | 4/4 |
| Productos | 1/1 |
| Categorias | 1/1 |
| NoEncontrado | 1/1 |
| Total | 19/19 |

- Archivos de pruebas: 7 de 7 exitosos.
- Pruebas unitarias: 19 de 19 exitosas.
- Pruebas fallidas: 0.

## 10. Compilación

```bash
npm run build
```

Resultado: compilación exitosa.

## 11. Conclusiones

El desarrollo del Laboratorio 12 permitió comprender
el funcionamiento de Angular Router y la comunicación
entre componentes mediante input() y output().

Se implementó una aplicación navegable con rutas
parametrizadas, componentes reutilizables y manejo
de rutas inexistentes.

Asimismo, se completaron los cuatro retos de
consolidación y se verificó el funcionamiento
de la aplicación mediante 19 pruebas unitarias exitosas.

Este proyecto servirá como base para implementar
formularios, validaciones y posteriormente la
integración con el backend Spring Boot.