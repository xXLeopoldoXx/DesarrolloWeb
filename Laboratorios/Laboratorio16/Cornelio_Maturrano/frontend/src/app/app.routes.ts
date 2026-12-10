import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Productos } from './pages/productos/productos';
import { ProductoNuevo } from './pages/producto-nuevo/producto-nuevo';
import { InventarioSalida } from './pages/inventario-salida/inventario-salida';
import { AdminResumen } from './pages/admin-resumen/admin-resumen';
import { Diagnostico } from './pages/diagnostico/diagnostico';

import { authGuard, adminGuard } from './core/auth.guards';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'productos',
    component: Productos,
    canActivate: [authGuard]
  },

  {
    path: 'productos/nuevo',
    component: ProductoNuevo,
    canActivate: [adminGuard]
  },

  {
    path: 'inventario/salida/:id',
    component: InventarioSalida,
    canActivate: [adminGuard]
  },

  {
    path: 'admin/resumen',
    component: AdminResumen,
    canActivate: [adminGuard]
  },

  {
    path: 'diagnostico',
    component: Diagnostico,
    canActivate: [authGuard]
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];