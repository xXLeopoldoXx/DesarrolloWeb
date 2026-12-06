// Contratos TypeScript equivalentes a las entidades y DTO del backend (Tienda UTP).
// Ojo: TypeScript no valida el JSON en tiempo de ejecución; estos tipos ayudan al compilar.

export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

export type NuevoProducto = Omit<Producto, 'id'>;

export interface TokenResponse {
  tokenType: string;
  accessToken: string;
  expiresInSeconds: number;
}

export interface Perfil {
  username: string;
  roles: string[];
}

export interface ResumenAdmin {
  totalProductos: number;
  productosConStockBajo: number;
  totalMovimientos: number;
  estado: string;
}
