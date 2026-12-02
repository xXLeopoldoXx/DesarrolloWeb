import { Routes } from '@angular/router';

import { Inicio } from './pages/inicio/inicio';
import { Productos } from './pages/productos/productos';
import { ProductoDetalle } from './pages/producto-detalle/producto-detalle';
import { NoEncontrado } from './pages/no-encontrado/no-encontrado';
import { FormularioPlantilla } from './pages/formulario-plantilla/formulario-plantilla';
import { FormularioReactivo } from './pages/formulario-reactivo/formulario-reactivo';
import { Usuarios } from './pages/usuarios/usuarios';
import { Login } from './pages/login/login';

import { authGuard, adminGuard } from './security/auth.guard';

export const routes: Routes = [
  { path: '', component: Inicio },

  // Autenticación - Laboratorio 15
  { path: 'login', component: Login },

  // Productos
  {
    path: 'productos',
    component: Productos,
    canActivate: [authGuard]
  },
  {
    path: 'productos/:id',
    component: ProductoDetalle,
    canActivate: [authGuard]
  },

  // Formularios - Laboratorio 13
  { path: 'plantilla', component: FormularioPlantilla },
  { path: 'reactivo', component: FormularioReactivo },

  // Gestión de usuarios - Laboratorio 14
  { path: 'usuarios', component: Usuarios },

  // Panel administrativo - Laboratorio 15
  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin').then(m => m.Admin),
    canActivate: [adminGuard]
  },

  // Salida de inventario - Laboratorio 15
  {
    path: 'salida-stock',
    loadComponent: () =>
      import('./pages/salida-stock/salida-stock')
        .then(m => m.SalidaStock),
    canActivate: [adminGuard]
  },

   // Registro de productos - Laboratorio 15
  {
    path: 'crear-producto',
    loadComponent: () =>
      import('./pages/crear-producto/crear-producto')
       .then(m => m.CrearProducto),
    canActivate: [adminGuard]
  },

  { path: '**', component: NoEncontrado }
];
