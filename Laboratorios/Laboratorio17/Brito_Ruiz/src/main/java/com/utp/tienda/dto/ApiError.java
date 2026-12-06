package com.utp.tienda.dto;

import java.time.LocalDateTime;

/** Contrato uniforme para errores de validación y de lectura del JSON (Semana 16). */
public record ApiError(
    String codigo,
    String mensaje,
    LocalDateTime fecha
) {}
