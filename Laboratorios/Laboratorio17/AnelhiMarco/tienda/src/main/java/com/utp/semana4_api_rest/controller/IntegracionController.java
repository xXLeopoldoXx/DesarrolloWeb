package com.utp.semana4_api_rest.controller;

import java.time.LocalDate;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.utp.semana4_api_rest.dto.RespuestaIntegracion;
import com.utp.semana4_api_rest.dto.SolicitudIntegracion;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/diagnostico")
public class IntegracionController {

    @GetMapping("/estado")
    public EstadoIntegracion estado() {
        return new EstadoIntegracion("OPERATIVO", "Tienda UTP API", LocalDate.now());
    }

    @PostMapping("/validar")
    public RespuestaIntegracion validar(@Valid @RequestBody SolicitudIntegracion solicitud) {
        return new RespuestaIntegracion(
                "Datos recibidos y validados",
                solicitud.nombre(),
                solicitud.monto(),
                solicitud.fecha(),
                solicitud.correo());
    }

    public record EstadoIntegracion(String estado, String servicio, LocalDate fecha) {
    }
}
