package com.utp.semana4_api_rest.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.OptBoolean;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

public record SolicitudIntegracion(
        @NotBlank(message = "Ingresa el nombre.")
        @Size(min = 3, message = "Ingresa al menos 3 caracteres.")
        String nombre,

        @NotNull(message = "Ingresa el monto.")
        @DecimalMin(value = "0.01", message = "El monto debe ser mayor o igual a 0.01.")
        BigDecimal monto,

        @NotNull(message = "Ingresa la fecha.")
        @PastOrPresent(message = "La fecha no puede estar en el futuro.")
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "uuuu-MM-dd", lenient = OptBoolean.FALSE)
        LocalDate fecha,

        @Email(message = "Escribe un correo válido.")
        @Size(max = 254, message = "El correo puede tener hasta 254 caracteres.")
        String correo) {

    public SolicitudIntegracion {
        if (nombre != null) {
            nombre = nombre.strip();
        }
        if (correo != null) {
            correo = correo.isBlank() ? null : correo.strip();
        }
    }
}
