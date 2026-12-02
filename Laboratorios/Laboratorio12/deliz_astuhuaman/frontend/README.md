# Laboratorio 12 — Rutas en Angular y comunicación entre componentes

**Autor:** Deliz Astuhuaman  
**Curso:** Desarrollo Web Integrado  
**Semana:** 12

## Descripción

Proyecto `frontend-semana12` desarrollado con Angular 22 (componentes standalone, SCSS y Angular Router) que implementa una SPA con navegación sin recarga, rutas parametrizadas y comunicación explícita y tipada entre componentes padre e hijo mediante `input()` y `output()`.

## Mapa de rutas

| Ruta | Componente | Descripción |
| :--- | :--- | :--- |
| `/` | `Inicio` | Vista principal de bienvenida con enlace a `/productos` |
| `/productos` | `Productos` | Catálogo de productos (componente padre de `ProductoCard`) |
| `/productos/:id` | `ProductoDetalle` | Detalle del producto obtenido mediante `ActivatedRoute` |
| `/categorias` | `Categorias` | Listado de categorías únicas de `PRODUCTOS` (Reto A) |
| `**` | `NoEncontrado` | Página 404 para rutas inexistentes (siempre al final) |

## Comunicación entre componentes

- **Padre (`Productos`) → Hijo (`ProductoCard`)**: mediante `input.required<Producto>()` para el producto y `input(false)` para `destacado`.
- **Hijo (`ProductoCard`) → Padre (`Productos`)**: mediante `output<number>()` para `verDetalle`, `favorito` y `agregarComparacion`.
- **Navegación programática**: al recibir `verDetalle($event)`, el componente `Productos` ejecuta `this.router.navigate(['/productos', id])`.

## Retos de consolidación

- **Reto A (Nueva ruta Categorías):** Se implementó el componente `pages/categorias`, la ruta `/categorias`, el enlace en el menú principal y el cálculo de categorías únicas a partir de `PRODUCTOS`.
- **Reto B (Tarjeta reutilizable):** Se añadió `destacado = input(false)` en `ProductoCard`; al ser `true`, se aplica la clase CSS `.destacado` y una insignia visual. `Productos` marca como destacados los productos con `precio > 1000`.
- **Reto C (Evento adicional):** Se agregó `agregarComparacion = output<number>()` en `ProductoCard` y `Productos` almacena los identificadores únicos añadidos para mostrar cuántos productos están en comparación.
- **Reto D (Consulta directa `/productos/1` vs `/productos/999`):** Ambas URLs coinciden con la misma definición de ruta `productos/:id`, por lo que Angular Router renderiza el mismo componente `ProductoDetalle`. La diferencia se produce al consultar los datos locales: `ProductoDetalle` extrae el parámetro `id` de `ActivatedRoute.snapshot.paramMap`, lo convierte a `number` y busca en `PRODUCTOS` con `find()`. Para `1` encuentra el objeto `Laptop Pro` y renderiza el bloque `@if`; para `999`, `find()` retorna `undefined` y la plantilla entra al bloque `@else` mostrando `"Producto no encontrado"` (sin activar la ruta comodín `**`, porque la URL sí coincidió con `productos/:id`).

## Preguntas de reflexión

1. **¿Cuál es la diferencia entre cambiar de ruta con `routerLink` y usar un enlace `href` tradicional?**  
   `routerLink` intercepta el clic dentro de la SPA, actualiza la URL con la History API y cambia únicamente el componente dentro de `<router-outlet />` sin recargar la página ni volver a descargar `index.html`. Un `href` tradicional dispara una navegación completa del navegador hacia el servidor.
2. **¿Qué responsabilidad cumple `RouterOutlet`?**  
   Actúa como marcador de posición o ventana dentro de la plantilla donde Angular renderiza dinámicamente el componente asociado a la ruta activa.
3. **¿Por qué la ruta `**` debe colocarse al final?**  
   Angular evalúa el arreglo `routes` en orden de aparición y selecciona la primera coincidencia; si `**` estuviera antes, capturaría todas las rutas posteriores impidiendo acceder a ellas.
4. **¿Qué ventaja ofrece `input.required()` frente a un input opcional?**  
   Garantiza en tiempo de compilación que el componente padre siempre envíe el dato requerido, evitando valores `undefined` en tiempo de ejecución y haciendo explícito el contrato del componente.
5. **¿Por qué `output()` reduce el acoplamiento entre el componente hijo y el padre?**  
   El hijo solo emite eventos tipados sin conocer ni depender de la lógica de negocio, estado o navegación del padre; el padre decide qué acción ejecutar al escuchar el evento.
6. **¿Cuándo conviene usar un parámetro de ruta en lugar de un `input()`?**  
   Cuando el recurso debe identificarse directamente desde la URL (por ejemplo `/productos/:id`), permitiendo compartir enlaces, recargar la página en la misma vista y navegar usando el historial del navegador.
7. **¿Qué parte del flujo de esta práctica será reemplazada por datos provenientes del backend en la semana 14?**  
   El archivo local simulado `src/app/data/productos.mock.ts` (`PRODUCTOS`) será reemplazado por un servicio que consuma la API REST mediante `HttpClient`.

## Estructura

```text
frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   └── producto-card/
│   │   ├── data/
│   │   │   └── productos.mock.ts
│   │   ├── models/
│   │   │   └── producto.ts
│   │   ├── pages/
│   │   │   ├── categorias/
│   │   │   ├── inicio/
│   │   │   ├── no-encontrado/
│   │   │   ├── producto-detalle/
│   │   │   └── productos/
│   │   ├── app.config.ts
│   │   ├── app.html
│   │   ├── app.routes.ts
│   │   ├── app.scss
│   │   └── app.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
└── angular.json
```

## Ejecución

```bash
npm install
npm start       # http://localhost:4200/
npm run build   # Compilación de producción
npm test        # Pruebas unitarias con Vitest
```
