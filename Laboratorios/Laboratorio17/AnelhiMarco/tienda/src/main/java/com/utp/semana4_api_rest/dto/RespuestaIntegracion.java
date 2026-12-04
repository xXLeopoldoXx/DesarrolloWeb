package com.utp.semana4_api_rest.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonInclude;

public record RespuestaIntegracion(
        String mensaje,
        String nombre,
        BigDecimal monto,
        LocalDate fecha,
        @JsonInclude(JsonInclude.Include.NON_NULL) String correo) {
}
