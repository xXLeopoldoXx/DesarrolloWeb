package com.utp.tienda.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.utp.tienda.dto.ProductoRequest;
import com.utp.tienda.dto.ProductoResponse;
import com.utp.tienda.service.ProductoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService servicio;

    public ProductoController(ProductoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<ProductoResponse> listar() {
        return servicio.listar().stream().map(ProductoResponse::de).toList();
    }

    @GetMapping("/rango")
    public List<ProductoResponse> rango(@RequestParam BigDecimal min, @RequestParam BigDecimal max) {
        return servicio.listarPorRango(min, max).stream().map(ProductoResponse::de).toList();
    }

    @PostMapping
    public ResponseEntity<ProductoResponse> crear(@Valid @RequestBody ProductoRequest datos, Authentication auth) {
        ProductoResponse creado = ProductoResponse.de(servicio.crear(datos, auth.getName()));
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }
}
