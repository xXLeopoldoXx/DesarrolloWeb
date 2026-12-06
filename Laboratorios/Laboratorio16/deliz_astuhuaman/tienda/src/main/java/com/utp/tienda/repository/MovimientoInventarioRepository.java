package com.utp.tienda.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.utp.tienda.model.MovimientoInventario;

public interface MovimientoInventarioRepository extends JpaRepository<MovimientoInventario, Long> {
}
