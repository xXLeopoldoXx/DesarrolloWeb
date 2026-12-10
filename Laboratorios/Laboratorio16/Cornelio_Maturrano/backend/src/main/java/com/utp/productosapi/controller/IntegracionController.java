package com.utp.productosapi.controller;

import java.time.LocalDate;
import java.util.Map;

import com.utp.productosapi.dto.SolicitudIntegracion;
import com.utp.productosapi.dto.RespuestaIntegracion;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/diagnostico")
public class IntegracionController {

    @GetMapping("/estado")
    public Map<String, String> estado() {

        return Map.of(
            "estado", "OPERATIVO",
            "servicio", "Tienda UTP API",
            "fecha", LocalDate.now().toString()
        );
    }

    @PostMapping("/validar")
    public RespuestaIntegracion validar(
            @Valid @RequestBody SolicitudIntegracion solicitud) {

        return new RespuestaIntegracion(
            "Datos recibidos y validados",
            solicitud.nombre(),
            solicitud.monto(),
            solicitud.fecha()
        );
    }
}