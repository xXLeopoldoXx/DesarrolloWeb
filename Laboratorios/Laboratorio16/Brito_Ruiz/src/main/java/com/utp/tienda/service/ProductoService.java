package com.utp.tienda.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.utp.tienda.exception.RecursoNoEncontradoException;
import com.utp.tienda.exception.ReglaNegocioException;
import com.utp.tienda.model.MovimientoStock;
import com.utp.tienda.model.Producto;
import com.utp.tienda.repository.MovimientoStockRepository;
import com.utp.tienda.repository.ProductoRepository;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final MovimientoStockRepository movimientoRepository;

    public ProductoService(ProductoRepository productoRepository,
                           MovimientoStockRepository movimientoRepository) {
        this.productoRepository = productoRepository;
        this.movimientoRepository = movimientoRepository;
    }

    @Transactional(readOnly = true)
    public List<Producto> listar() {
        return productoRepository.findAll();
    }

    /**
     * Semana 15: antes era readOnly=true, y PostgreSQL rechazaba el INSERT («read-only transaction»).
     * Además se validan los datos en el servidor aunque Angular ya los haya validado.
     */
    @Transactional
    public Producto crear(Producto producto) {
        validarProducto(producto);
        producto.setId(null);
        producto.setNombre(producto.getNombre().trim());
        producto.setCategoria(producto.getCategoria().trim());
        return productoRepository.save(producto);
    }

    @Transactional(readOnly = true)
    public List<Producto> buscarPorNombre(String texto) {
        return productoRepository.buscarPorNombre(texto);
    }

    @Transactional(readOnly = true)
    public List<Producto> buscarPorCategoria(String categoria) {
        return productoRepository.findByCategoriaIgnoreCase(categoria);
    }

    @Transactional(readOnly = true)
    public List<Producto> buscarPorRango(BigDecimal min, BigDecimal max) {
        if (min.compareTo(max) > 0) {
            throw new ReglaNegocioException("El precio mínimo no puede superar al máximo");
        }
        return productoRepository.buscarPorRangoPrecio(min, max);
    }

    /**
     * Descuenta stock y registra el movimiento en UNA transacción: o se guardan los dos, o ninguno.
     * La fila del producto se bloquea mientras dura la operación (control de concurrencia).
     */
    @Transactional
    public Producto registrarSalida(Long productoId, int cantidad) {
        Producto producto = obtenerParaActualizar(productoId);
        validarSalida(producto, cantidad);

        // Dirty checking: Hibernate hace el UPDATE al confirmar la transacción.
        producto.setStock(producto.getStock() - cantidad);

        movimientoRepository.save(new MovimientoStock(
                producto, "SALIDA", cantidad, LocalDateTime.now()));

        return producto;
    }

    @Transactional
    public void simularSalidaConError(Long productoId, int cantidad) {
        Producto producto = obtenerParaActualizar(productoId);
        validarSalida(producto, cantidad);

        producto.setStock(producto.getStock() - cantidad);
        movimientoRepository.save(new MovimientoStock(
                producto, "SALIDA", cantidad, LocalDateTime.now()));

        // Error intencional: la transacción debe hacer rollback (no queda ningún cambio parcial).
        throw new IllegalStateException("Error simulado: la transacción debe hacer rollback");
    }

    private Producto obtenerParaActualizar(Long id) {
        return productoRepository.buscarParaActualizar(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado: " + id));
    }

    private void validarSalida(Producto producto, int cantidad) {
        if (cantidad <= 0) {
            throw new ReglaNegocioException("La cantidad debe ser mayor que cero");
        }
        if (producto.getStock() < cantidad) {
            throw new ReglaNegocioException("Stock insuficiente. Disponible: " + producto.getStock());
        }
    }

    private void validarProducto(Producto producto) {
        if (producto == null || producto.getNombre() == null || producto.getNombre().isBlank()) {
            throw new ReglaNegocioException("El nombre del producto es obligatorio");
        }
        if (producto.getCategoria() == null || producto.getCategoria().isBlank()) {
            throw new ReglaNegocioException("La categoría es obligatoria");
        }
        if (producto.getPrecio() == null || producto.getPrecio().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ReglaNegocioException("El precio debe ser mayor que cero");
        }
        if (producto.getStock() == null || producto.getStock() < 0) {
            throw new ReglaNegocioException("El stock no puede ser negativo");
        }
    }
}
