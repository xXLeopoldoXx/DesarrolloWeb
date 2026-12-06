// Contratos TypeScript equivalentes a los record de Java del diagnóstico (Semana 16).
// No validan el JSON en tiempo de ejecución: solo ayudan a detectar errores al compilar.

export interface EstadoIntegracion {
  estado: string;
  servicio: string;
  fecha: string; // ISO yyyy-MM-dd
}

export interface SolicitudIntegracion {
  nombre: string;
  monto: number;
  fecha: string; // ISO yyyy-MM-dd (LocalDate en Java), nunca un Date con zona horaria
  correo?: string | null; // opcional (reto intermedio)
}

export interface RespuestaIntegracion extends SolicitudIntegracion {
  mensaje: string;
}

export interface ApiError {
  codigo: string;
  mensaje: string;
  fecha: string;
}
