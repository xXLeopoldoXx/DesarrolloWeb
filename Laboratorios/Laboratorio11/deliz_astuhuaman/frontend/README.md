# Laboratorio 11 — Fundamentos Angular: Componentes & SCSS

**Autor:** Deliz Astuhuaman  
**Curso:** Desarrollo Web Integrado  
**Semana:** 11

## Descripción

Proyecto Angular 22 que implementa un catálogo de productos con:

- Componentes standalone (`AppHeader`, `AppFooter`, `SummaryPanel`, `App`)
- Tokens de diseño en SCSS (`_tokens.scss`) con variables de color y mixins
- Sintaxis de control de flujo (`@for`, `@if`, `@empty`) de Angular 17+
- Señales (`signal`) para el toggle de stock
- Enlace bidireccional (`ngModel`) para el buscador en tiempo real
- Métricas de productos (total y sin stock)

## Estructura

```
frontend/
├── src/
│   ├── app/
│   │   ├── features/
│   │   │   └── summary-panel/     # Panel de resumen de productos
│   │   ├── shared/
│   │   │   ├── app-header/        # Barra de navegación superior
│   │   │   └── app-footer/        # Pie de página
│   │   ├── app.ts                 # Componente raíz
│   │   ├── app.html               # Template del catálogo
│   │   └── app.scss               # Estilos del componente raíz
│   └── styles/
│       └── _tokens.scss           # Tokens de color y mixins globales
└── angular.json
```

## Ejecución

```bash
npm install
npm start
```

La aplicación se sirve en `http://localhost:4200`.
