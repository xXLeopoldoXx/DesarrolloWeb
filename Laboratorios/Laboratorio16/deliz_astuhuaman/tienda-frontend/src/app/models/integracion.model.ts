export interface EstadoIntegracion {
  estado: string;
  servicio: string;
  fecha: string; // ISO yyyy-MM-dd
}

export interface SolicitudIntegracion {
  nombre: string;
  monto: number;
  fecha: string; // ISO yyyy-MM-dd (LocalDate en Java)
  correo?: string; // opcional (reto intermedio)
}

export interface RespuestaIntegracion extends SolicitudIntegracion {
  mensaje: string;
}

export interface ApiError {
  codigo: string;
  mensaje: string;
  fecha: string;
}
