package com.utp.tienda.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import com.utp.tienda.exception.RecursoNoEncontradoException;
import com.utp.tienda.exception.ReglaNegocioException;
import com.utp.tienda.model.MovimientoStock;
import com.utp.tienda.model.Producto;
import com.utp.tienda.repository.MovimientoStockRepository;
import com.utp.tienda.repository.ProductoRepository;

/** Reglas de negocio del inventario, sin base de datos (Mockito). */
class ProductoServiceTest {

    private final ProductoRepository productos = mock(ProductoRepository.class);
    private final MovimientoStockRepository movimientos = mock(MovimientoStockRepository.class);
    private final ProductoService servicio = new ProductoService(productos, movimientos);

    private Producto mouseConStock(int stock) {
        Producto p = new Producto("Mouse", "Tecnologia", new BigDecimal("90.00"), stock);
        p.setId(1L);
        when(productos.buscarParaActualizar(1L)).thenReturn(Optional.of(p));
        return p;
    }

    @Test
    void salidaValida_descuentaElStockYRegistraElMovimiento() {
        Producto mouse = mouseConStock(5);

        Producto resultado = servicio.registrarSalida(1L, 2);

        assertThat(resultado.getStock()).isEqualTo(3);
        verify(movimientos).save(any(MovimientoStock.class));
        assertThat(mouse.getStock()).isEqualTo(3);
    }

    @Test
    void salidaDeCeroONegativa_seRechazaSinTocarElStock() {
        Producto mouse = mouseConStock(5);

        assertThatThrownBy(() -> servicio.registrarSalida(1L, 0)).isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(() -> servicio.registrarSalida(1L, -3)).isInstanceOf(ReglaNegocioException.class);

        assertThat(mouse.getStock()).isEqualTo(5);
        verify(movimientos, never()).save(any());
    }

    @Test
    void salidaMayorAlStock_seRechazaConMensajeClaro() {
        Producto mouse = mouseConStock(2);

        assertThatThrownBy(() -> servicio.registrarSalida(1L, 3))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("Stock insuficiente");

        assertThat(mouse.getStock()).isEqualTo(2);
        verify(movimientos, never()).save(any());
    }

    @Test
    void salidaDeUnProductoInexistente_responde404() {
        when(productos.buscarParaActualizar(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.registrarSalida(99L, 1)).isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    void crear_validaLosDatosEnElServidor() {
        assertThatThrownBy(() -> servicio.crear(new Producto(" ", "Tecnologia", BigDecimal.TEN, 1)))
                .isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(() -> servicio.crear(new Producto("Mouse", "Tecnologia", BigDecimal.ZERO, 1)))
                .isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(() -> servicio.crear(new Producto("Mouse", "Tecnologia", BigDecimal.TEN, -1)))
                .isInstanceOf(ReglaNegocioException.class);
        verify(productos, never()).save(any());
    }

    @Test
    void crear_guardaElProductoConTextoLimpio() {
        when(productos.save(any(Producto.class))).thenAnswer(llamada -> llamada.getArgument(0));

        Producto creado = servicio.crear(new Producto("  Lápiz  ", " Utiles ", new BigDecimal("1.50"), 10));

        assertThat(creado.getNombre()).isEqualTo("Lápiz");
        assertThat(creado.getCategoria()).isEqualTo("Utiles");
    }

    @Test
    void rangoDePrecioInvertido_seRechaza() {
        assertThatThrownBy(() -> servicio.buscarPorRango(new BigDecimal("1000"), new BigDecimal("100")))
                .isInstanceOf(ReglaNegocioException.class);
    }
}
