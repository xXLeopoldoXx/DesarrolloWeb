package com.utp.tienda.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.utp.tienda.dto.ProductoRequest;
import com.utp.tienda.dto.ResumenAdminResponse;
import com.utp.tienda.exception.CantidadInvalidaException;
import com.utp.tienda.exception.ProductoNoEncontradoException;
import com.utp.tienda.exception.StockInsuficienteException;
import com.utp.tienda.model.MovimientoInventario;
import com.utp.tienda.model.Producto;
import com.utp.tienda.repository.MovimientoInventarioRepository;
import com.utp.tienda.repository.ProductoRepository;

@Service
public class ProductoService {

    private final ProductoRepository productos;
    private final MovimientoInventarioRepository movimientos;

    public ProductoService(ProductoRepository productos, MovimientoInventarioRepository movimientos) {
        this.productos = productos;
        this.movimientos = movimientos;
    }

    @Transactional(readOnly = true)
    public List<Producto> listar() {
        return productos.findAll();
    }

    @Transactional(readOnly = true)
    public List<Producto> listarPorRango(BigDecimal min, BigDecimal max) {
        return productos.buscarPorRango(min, max);
    }

    @Transactional
    public Producto crear(ProductoRequest datos, String usuario) {
        Producto nuevo = productos.save(
                new Producto(datos.nombre().trim(), datos.categoria().trim(), datos.precio(), datos.stock()));
        if (datos.stock() > 0) {
            movimientos.save(new MovimientoInventario(nuevo, "ENTRADA", datos.stock(), usuario));
        }
        return nuevo;
    }

    /**
     * Descuenta stock y registra el movimiento en UNA transaccion: o se guardan ambos o ninguno.
     * Ante dos descuentos simultaneos, @Version hace fallar al segundo (409) en vez de pisar el stock.
     */
    @Transactional
    public Producto registrarSalida(Long id, int cantidad, String usuario) {
        if (cantidad <= 0) {
            throw new CantidadInvalidaException();
        }
        Producto producto = productos.findById(id).orElseThrow(() -> new ProductoNoEncontradoException(id));
        if (cantidad > producto.getStock()) {
            throw new StockInsuficienteException(producto.getStock(), cantidad);
        }
        producto.descontar(cantidad);
        movimientos.save(new MovimientoInventario(producto, "SALIDA", cantidad, usuario));
        return producto;
    }

    @Transactional(readOnly = true)
    public ResumenAdminResponse resumen() {
        return new ResumenAdminResponse(
                productos.count(),
                productos.totalUnidades(),
                productos.valorInventario(),
                productos.countByStock(0),
                movimientos.count());
    }
}
