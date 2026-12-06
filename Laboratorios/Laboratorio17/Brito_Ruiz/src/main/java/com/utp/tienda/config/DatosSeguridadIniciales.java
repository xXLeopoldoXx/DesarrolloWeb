package com.utp.tienda.config;

import com.utp.tienda.model.Producto;
import com.utp.tienda.model.Rol;
import com.utp.tienda.model.Usuario;
import com.utp.tienda.repository.ProductoRepository;
import com.utp.tienda.repository.RolRepository;
import com.utp.tienda.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.Set;

@Configuration
@Profile("lab") // Semana 17: cuentas y catálogo didácticos SOLO con el perfil lab (nunca en un servidor público)
public class DatosSeguridadIniciales {

    @Bean
    public CommandLineRunner cargarUsuarios(
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            ProductoRepository productoRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            Rol rolUser = rolRepository.findByNombre("ROLE_USER")
                    .orElseGet(() -> rolRepository.save(new Rol("ROLE_USER")));
            Rol rolAdmin = rolRepository.findByNombre("ROLE_ADMIN")
                    .orElseGet(() -> rolRepository.save(new Rol("ROLE_ADMIN")));

            if (usuarioRepository.findByUsername("usuario").isEmpty()) {
                Usuario usuario = new Usuario(
                        "usuario",
                        passwordEncoder.encode("Usuario123*"),
                        true
                );
                usuario.setRoles(Set.of(rolUser));
                usuarioRepository.save(usuario);
            }

            if (usuarioRepository.findByUsername("admin").isEmpty()) {
                Usuario admin = new Usuario(
                        "admin",
                        passwordEncoder.encode("Admin123*"),
                        true
                );
                admin.setRoles(Set.of(rolAdmin, rolUser));
                usuarioRepository.save(admin);
            }

            // Catálogo de práctica: solo si no hay productos (no pisa datos existentes)
            if (productoRepository.count() == 0) {
                productoRepository.save(new Producto("Mouse inalámbrico", "Tecnologia", new BigDecimal("90.00"), 15));
                productoRepository.save(new Producto("Teclado mecánico", "Tecnologia", new BigDecimal("249.90"), 8));
                productoRepository.save(new Producto("Monitor 24 pulgadas", "Tecnologia", new BigDecimal("699.00"), 4));
                productoRepository.save(new Producto("Cuaderno A4", "Utiles", new BigDecimal("12.50"), 60));
                productoRepository.save(new Producto("Mochila escolar", "Accesorios", new BigDecimal("129.00"), 3));
            }
        };
    }
}