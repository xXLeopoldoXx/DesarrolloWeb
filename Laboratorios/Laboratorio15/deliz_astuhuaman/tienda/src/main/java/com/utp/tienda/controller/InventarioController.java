package com.utp.tienda.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.utp.tienda.dto.ProductoResponse;
import com.utp.tienda.service.ProductoService;

@RestController
@RequestMapping("/api/inventario")
public class InventarioController {

    private final ProductoService servicio;

    public InventarioController(ProductoService servicio) {
        this.servicio = servicio;
    }

    // "cantidad" llega como int: 2.5 o "abc" producen 400 antes de entrar al servicio.
    @PostMapping("/{id}/salida")
    public ProductoResponse salida(@PathVariable Long id, @RequestParam int cantidad, Authentication auth) {
        return ProductoResponse.de(servicio.registrarSalida(id, cantidad, auth.getName()));
    }
}
