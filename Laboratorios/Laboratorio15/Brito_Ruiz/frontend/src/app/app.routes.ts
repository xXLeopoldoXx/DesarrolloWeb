import { Routes } from '@angular/router';

import { adminGuard, authGuard, invitadoGuard } from './core/auth.guards';
import { AdminResumen } from './pages/admin-resumen/admin-resumen';
import { Login } from './pages/login/login';
import { ProductoNuevo } from './pages/producto-nuevo/producto-nuevo';
import { Productos } from './pages/productos/productos';
import { SalidaStock } from './pages/salida-stock/salida-stock';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [invitadoGuard] },
  { path: 'productos', component: Productos, canActivate: [authGuard] },
  { path: 'productos/nuevo', component: ProductoNuevo, canActivate: [authGuard, adminGuard] },
  { path: 'admin/resumen', component: AdminResumen, canActivate: [authGuard, adminGuard] },
  // Semana 15: salida de inventario validada (el POST también está protegido en Spring Security)
  { path: 'inventario/salida/:id', component: SalidaStock, canActivate: [authGuard, adminGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  { path: '**', redirectTo: 'productos' }
];
