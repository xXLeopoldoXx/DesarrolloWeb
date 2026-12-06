package com.utp.tienda.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

import com.utp.tienda.model.Producto;
import com.utp.tienda.repository.MovimientoInventarioRepository;
import com.utp.tienda.repository.ProductoRepository;

/** P16: la transaccion fallida no deja cambios parciales. */
@SpringBootTest
@ActiveProfiles("test")
class ProductoServiceTransaccionTest {

    @Autowired
    private ProductoService servicio;
    @Autowired
    private ProductoRepository productos;
    @Autowired
    private MovimientoInventarioRepository movimientos;

    @Test
    void siFallaElRegistroDelMovimientoElStockNoCambia() {
        Producto p = productos.save(new Producto("Rollback", "Pruebas", new BigDecimal("20.00"), 10));
        long movimientosAntes = movimientos.count();

        // El usuario excede la columna de 50 caracteres: el INSERT del movimiento falla
        // DESPUES de descontar el stock en memoria. La transaccion completa debe revertirse.
        String usuarioInvalido = "u".repeat(120);
        assertThrows(DataIntegrityViolationException.class,
                () -> servicio.registrarSalida(p.getId(), 3, usuarioInvalido));

        assertEquals(10, productos.findById(p.getId()).orElseThrow().getStock());
        assertEquals(movimientosAntes, movimientos.count());
    }
}
