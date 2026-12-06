package com.utp.tienda.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.utp.tienda.model.Producto;
import com.utp.tienda.service.ProductoService;

/**
 * Contrato de la Semana 15: POST /api/inventario/{id}/salida?cantidad=N (solo ADMIN, ver SecurityConfig).
 * Reutiliza la misma operación transaccional que POST /api/productos/{id}/salidas de la Semana 7.
 */
@RestController
@RequestMapping("/api/inventario")
public class InventarioController {

    private final ProductoService service;

    public InventarioController(ProductoService service) {
        this.service = service;
    }

    @PostMapping("/{id}/salida")
    public ResponseEntity<Producto> registrarSalida(@PathVariable Long id, @RequestParam int cantidad) {
        return ResponseEntity.ok(service.registrarSalida(id, cantidad));
    }
}
