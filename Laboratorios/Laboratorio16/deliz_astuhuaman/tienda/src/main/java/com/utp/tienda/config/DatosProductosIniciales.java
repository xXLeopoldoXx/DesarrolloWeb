package com.utp.tienda.config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.utp.tienda.model.Producto;
import com.utp.tienda.repository.ProductoRepository;

/** Catalogo de ejemplo para el laboratorio (perfil "lab"). */
@Component
@Profile("lab")
public class DatosProductosIniciales implements ApplicationRunner {

    private final ProductoRepository productos;

    public DatosProductosIniciales(ProductoRepository productos) {
        this.productos = productos;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (productos.count() > 0) {
            return;
        }
        productos.saveAll(List.of(
                new Producto("Mouse inalámbrico", "Tecnología", new BigDecimal("59.90"), 25),
                new Producto("Teclado mecánico", "Tecnología", new BigDecimal("189.00"), 12),
                new Producto("Monitor 24 pulgadas", "Tecnología", new BigDecimal("649.00"), 8),
                new Producto("Mochila para laptop", "Accesorios", new BigDecimal("99.50"), 30),
                new Producto("Cuaderno universitario", "Papelería", new BigDecimal("8.50"), 120),
                new Producto("Silla ergonómica", "Mobiliario", new BigDecimal("899.00"), 0)));
    }
}
