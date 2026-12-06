package com.utp.tienda.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Respuesta tipada del diagnóstico: Jackson serializa LocalDate como "yyyy-MM-dd". */
public record RespuestaIntegracion(
    String mensaje,
    String nombre,
    BigDecimal monto,
    LocalDate fecha,
    String correo
) {}
