package com.utp.tienda.dto;

import java.math.BigDecimal;

public record ResumenAdminResponse(
        long totalProductos,
        long unidadesEnStock,
        BigDecimal valorInventario,
        long productosSinStock,
        long totalMovimientos) {
}
