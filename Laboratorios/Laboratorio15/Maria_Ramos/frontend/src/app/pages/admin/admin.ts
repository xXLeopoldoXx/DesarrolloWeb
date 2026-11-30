import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdminService, ResumenAdmin } from '../../services/admin/admin';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin implements OnInit {

  private adminService = inject(AdminService);

  resumen = signal<ResumenAdmin | null>(null);
  cargando = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.obtenerResumen();
  }

  obtenerResumen(): void {
    this.cargando.set(true);
    this.error.set('');

    this.adminService.obtenerResumen().subscribe({
      next: datos => {
        this.resumen.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el resumen administrativo.');
        this.cargando.set(false);
      }
    });
  }
}
