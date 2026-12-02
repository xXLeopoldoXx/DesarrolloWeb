import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PRODUCTOS } from '../../data/productos.mock';

interface CategoriaResumen {
  nombre: string;
  cantidad: number;
  productos: string[];
}

@Component({
  selector: 'app-categorias',
  imports: [RouterLink],
  templateUrl: './categorias.html',
  styleUrl: './categorias.scss'
})
export class Categorias {
  readonly categorias: CategoriaResumen[] = [
    ...new Set(PRODUCTOS.map(producto => producto.categoria))
  ].map(nombre => {
    const asociados = PRODUCTOS.filter(producto => producto.categoria === nombre);
    return {
      nombre,
      cantidad: asociados.length,
      productos: asociados.map(producto => producto.nombre)
    };
  });
}
