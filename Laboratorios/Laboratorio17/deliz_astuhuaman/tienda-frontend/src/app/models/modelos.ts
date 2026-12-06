export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

export type ProductoNuevo = Omit<Producto, 'id'>;

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
}

export interface Perfil {
  username: string;
  roles: string[];
}

export interface ResumenAdmin {
  totalProductos: number;
  unidadesEnStock: number;
  valorInventario: number;
  productosSinStock: number;
  totalMovimientos: number;
}
