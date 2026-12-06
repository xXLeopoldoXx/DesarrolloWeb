import { Routes } from '@angular/router';

import { adminGuard, authGuard } from './core/auth.guards';
import { AdminResumen } from './pages/admin-resumen/admin-resumen';
import { Login } from './pages/login/login';
import { ProductoNuevoPage } from './pages/producto-nuevo/producto-nuevo';
import { Productos } from './pages/productos/productos';
import { SalidaStock } from './pages/salida-stock/salida-stock';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  { path: 'login', component: Login },
  { path: 'productos', component: Productos, canActivate: [authGuard] },
  { path: 'productos/nuevo', component: ProductoNuevoPage, canActivate: [authGuard, adminGuard] },
  { path: 'admin/resumen', component: AdminResumen, canActivate: [authGuard, adminGuard] },
  // Salida de stock con cantidad validada (semana 15, seccion 6).
  { path: 'inventario/salida/:id', component: SalidaStock, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: 'productos' }
];
