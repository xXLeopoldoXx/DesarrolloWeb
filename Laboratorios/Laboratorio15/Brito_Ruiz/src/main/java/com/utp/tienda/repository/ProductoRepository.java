package com.utp.tienda.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.utp.tienda.model.Producto;

import jakarta.persistence.LockModeType;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    /** Consulta JPQL por rango de precio (Semana 7). */
    @Query("""
        SELECT p
        FROM Producto p
        WHERE p.precio BETWEEN :min AND :max
        ORDER BY p.precio ASC
    """)
    List<Producto> buscarPorRangoPrecio(
        @Param("min") BigDecimal min,
        @Param("max") BigDecimal max
    );

    /** Búsqueda por texto en el nombre, sin distinguir mayúsculas. */
    @Query("""
        SELECT p
        FROM Producto p
        WHERE LOWER(p.nombre) LIKE LOWER(CONCAT('%', :texto, '%'))
        ORDER BY p.nombre ASC
    """)
    List<Producto> buscarPorNombre(@Param("texto") String texto);

    List<Producto> findByCategoriaIgnoreCase(String categoria);

    /**
     * Lee el producto bloqueando su fila hasta el fin de la transacción (SELECT ... FOR UPDATE).
     * Así dos salidas simultáneas no pueden descontar el mismo stock dos veces (Semana 15, concurrencia).
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Producto p WHERE p.id = :id")
    Optional<Producto> buscarParaActualizar(@Param("id") Long id);

    long countByStockLessThan(int stock);
}
