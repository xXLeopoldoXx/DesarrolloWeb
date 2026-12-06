package com.utp.tienda.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.utp.tienda.dto.ResumenAdminResponse;
import com.utp.tienda.service.ProductoService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProductoService servicio;

    public AdminController(ProductoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping("/resumen")
    public ResumenAdminResponse resumen() {
        return servicio.resumen();
    }
}
