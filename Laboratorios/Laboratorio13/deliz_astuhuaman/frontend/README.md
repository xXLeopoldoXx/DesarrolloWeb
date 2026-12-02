# Laboratorio 13 — Formularios en Angular

**Autor:** Deliz Astuhuaman  
**Curso:** Desarrollo Web Integrado  
**Semana:** 13

## Descripción

Aplicación web `laboratorio-formularios` desarrollada con Angular 22 (componentes standalone, CSS, sintaxis moderna `@if` / `@for`, formularios tipados y carga diferida de rutas) que compara y aplica los dos enfoques de formularios en Angular: basados en plantillas y reactivos.

## Vistas y rutas

| Ruta | Componente | Enfoque |
| :--- | :--- | :--- |
| `/plantilla` | `FormularioPlantillaComponent` | Basado en plantillas (`FormsModule`, `ngModel`, `NgForm`) |
| `/reactivo` | `FormularioReactivoComponent` | Reactivo (`ReactiveFormsModule`, `FormBuilder`, `FormArray`, `FormGroup`) |

La ruta raíz `/` y cualquier ruta inexistente `**` redirigen a `/plantilla`.

## Validaciones implementadas

### Formulario de contacto (`/plantilla`)
- `nombre`: obligatorio, entre 3 y 60 caracteres.
- `correo`: obligatorio y formato de correo válido.
- `tipo`: selector (`consulta`, `sugerencia`, `reclamo`).
- `mensaje`: obligatorio, entre 10 y 300 caracteres, con contador dinámico.
- `acepta`: casilla obligatoria.

### Formulario de registro (`/reactivo`)
- `nombre`: obligatorio, entre 3 y 60 caracteres.
- `correo`: obligatorio, formato válido y validador personalizado `dominioCorreoValidator('universidad.edu.pe')` (`{ dominioInvalido: true }`).
- `dni`: obligatorio, exactamente 8 dígitos (`^\d{8}$`).
- `edad`: obligatorio y validador personalizado `edadMinimaValidator(18)`.
- `telefono`: opcional, exactamente 9 dígitos si se ingresa (`^\d{9}$`).
- `password` y `confirmarPassword`: obligatorios, mínimo 8 caracteres, al menos una mayúscula y un número, más el validador de grupo `passwordsIgualesValidator` (`{ passwordsNoCoinciden: true }`).
- `habilidades`: `FormArray` dinámico de controles (mínimo 1).
- `direcciones`: `FormArray` dinámico de `FormGroup` con `departamento`, `provincia` y `direccion` (mínimo 1).
- `aceptaTerminos`: `Validators.requiredTrue`.

## Actividades complementarias

- **Actividad 1 (DNI peruano):** Campo `dni` obligatorio de 8 dígitos con mensajes separados para `required` y `pattern`.
- **Actividad 2 (Validación personalizada de correo):** `dominioCorreoValidator` en `src/app/validators/registro.validators.ts` restringe el dominio a `@universidad.edu.pe` devolviendo `{ dominioInvalido: true }`.
- **Actividad 3 (Direcciones dinámicas):** `FormArray` `direcciones` donde cada ítem es un `FormGroup` con `departamento`, `provincia` y `direccion`, con acciones para agregar y eliminar.
- **Actividad 4 (Conexión con Spring Boot):** No se conecta a un backend en este proyecto frontend-only (según la sección 3 de la guía, los datos válidos se muestran en consola y en la sección de depuración).

## Estructura

```text
frontend/
├── src/
│   ├── app/
│   │   ├── pages/
│   │   │   ├── formulario-plantilla/
│   │   │   └── formulario-reactivo/
│   │   ├── validators/
│   │   │   └── registro.validators.ts
│   │   ├── app.config.ts
│   │   ├── app.css
│   │   ├── app.html
│   │   ├── app.routes.ts
│   │   └── app.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
└── angular.json
```

## Ejecución

```bash
npm install
npm start       # http://localhost:4200/
npm run build   # Compilación de producción
npm test        # Pruebas unitarias con Vitest
```
