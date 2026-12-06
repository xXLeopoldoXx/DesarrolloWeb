package com.utp.tienda.dto;

import java.time.LocalDateTime;

/** Contrato uniforme de errores de la API (Semana 16). */
public record ApiError(String codigo, String mensaje, LocalDateTime fecha) {

    public static ApiError de(String codigo, String mensaje) {
        return new ApiError(codigo, mensaje, LocalDateTime.now());
    }

    /** JSON minimo para los filtros de seguridad (que actuan antes del serializador de Spring MVC). */
    public String aJson() {
        return "{\"codigo\":\"" + escapar(codigo) + "\",\"mensaje\":\"" + escapar(mensaje)
                + "\",\"fecha\":\"" + fecha + "\"}";
    }

    private static String escapar(String texto) {
        return texto.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
