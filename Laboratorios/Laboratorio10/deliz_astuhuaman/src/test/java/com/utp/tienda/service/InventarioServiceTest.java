package com.utp.tienda.service;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import org.mockito.Mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.utp.tienda.exception.ProductoNoEncontradoException;
import com.utp.tienda.exception.StockInsuficienteException;
import com.utp.tienda.model.MovimientoStock;
import com.utp.tienda.model.Producto;
import com.utp.tienda.repository.MovimientoStockRepository;
import com.utp.tienda.repository.ProductoRepository;

@ExtendWith(MockitoExtension.class)
class InventarioServiceTest {

    @Mock
    private ProductoRepository productoRepository;

    @Mock
    private MovimientoStockRepository movimientoRepository;

    private InventarioService inventarioService;

    @BeforeEach
    void setUp() {
        inventarioService = new InventarioService(productoRepository, movimientoRepository);
    }

    @Test
    void registrarSalida_conStockSuficiente_descuentaStockYGuardaMovimiento() {
        Producto producto = new Producto("Teclado Mecánico", "Periféricos", new BigDecimal("150.00"), 10);
        producto.setId(1L);

        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto));

        Producto resultado = inventarioService.registrarSalida(1L, 3);

        assertNotNull(resultado);
        assertEquals(7, resultado.getStock());
        verify(movimientoRepository).save(any(MovimientoStock.class));
    }

    @Test
    void registrarSalida_conStockInsuficiente_lanzaExcepcion() {
        Producto producto = new Producto("Mouse Gamer", "Periféricos", new BigDecimal("80.00"), 2);
        producto.setId(1L);

        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto));

        assertThrows(StockInsuficienteException.class, () ->
                inventarioService.registrarSalida(1L, 10));

        assertEquals(2, producto.getStock());
        verify(movimientoRepository, never()).save(any());
    }

    @Test
    void registrarSalida_conCantidadNegativaOCero_lanzaIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () ->
                inventarioService.registrarSalida(1L, 0));

        assertThrows(IllegalArgumentException.class, () ->
                inventarioService.registrarSalida(1L, -5));

        verify(movimientoRepository, never()).save(any());
    }

    @Test
    void registrarSalida_conProductoInexistente_lanzaProductoNoEncontrado() {
        when(productoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ProductoNoEncontradoException.class, () ->
                inventarioService.registrarSalida(99L, 2));

        verify(movimientoRepository, never()).save(any());
    }
}
