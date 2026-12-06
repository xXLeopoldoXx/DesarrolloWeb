package com.utp.tienda.dto;

import java.math.BigDecimal;

import com.utp.tienda.model.Producto;

public record ProductoResponse(
        Long id,
        String nombre,
        String categoria,
        BigDecimal precio,
        int stock) {

    public static ProductoResponse de(Producto p) {
        return new ProductoResponse(p.getId(), p.getNombre(), p.getCategoria(), p.getPrecio(), p.getStock());
    }
}
