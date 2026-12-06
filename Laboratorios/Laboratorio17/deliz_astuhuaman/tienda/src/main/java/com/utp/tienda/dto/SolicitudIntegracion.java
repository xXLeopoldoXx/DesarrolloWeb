package com.utp.tienda.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

/** Contrato de entrada del módulo de diagnóstico. BigDecimal para importes; LocalDate = fecha de calendario ISO. */
public record SolicitudIntegracion(
        @NotBlank @Size(min = 3) String nombre,
        @NotNull @DecimalMin("0.01") BigDecimal monto,
        @NotNull @PastOrPresent LocalDate fecha,
        // Reto intermedio: correo opcional; si viene, debe tener formato válido.
        @jakarta.validation.constraints.Email String correo) {
}
