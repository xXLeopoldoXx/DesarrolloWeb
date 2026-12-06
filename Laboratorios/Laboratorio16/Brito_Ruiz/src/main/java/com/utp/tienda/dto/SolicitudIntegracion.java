package com.utp.tienda.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

/**
 * Contrato de entrada del diagnóstico (Semana 16).
 * BigDecimal para importes (no double) y LocalDate en ISO yyyy-MM-dd.
 * correo es OPCIONAL (reto intermedio): si viene, debe tener formato válido; si no viene, se acepta.
 */
public record SolicitudIntegracion(
    @NotBlank(message = "es obligatorio")
    @Size(min = 3, message = "debe tener al menos 3 caracteres")
    String nombre,

    @NotNull(message = "es obligatorio")
    @DecimalMin(value = "0.01", message = "debe ser mayor o igual a 0.01")
    BigDecimal monto,

    @NotNull(message = "es obligatoria")
    @PastOrPresent(message = "no puede ser futura")
    LocalDate fecha,

    @Email(message = "no tiene un formato válido")
    String correo
) {}
