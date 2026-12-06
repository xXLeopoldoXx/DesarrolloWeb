package com.utp.tienda.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.utp.tienda.model.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    // Consulta JPQL por rango de precio (Semana 6-7).
    @Query("select p from Producto p where p.precio between :min and :max order by p.precio")
    List<Producto> buscarPorRango(@Param("min") BigDecimal min, @Param("max") BigDecimal max);

    @Query("select coalesce(sum(p.stock), 0) from Producto p")
    long totalUnidades();

    @Query("select coalesce(sum(p.precio * p.stock), 0) from Producto p")
    BigDecimal valorInventario();

    long countByStock(int stock);
}
