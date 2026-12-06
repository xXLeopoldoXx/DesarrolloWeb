package com.utp.tienda.config;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.utp.tienda.model.Rol;
import com.utp.tienda.model.Usuario;
import com.utp.tienda.repository.RolRepository;
import com.utp.tienda.repository.UsuarioRepository;

/**
 * Cuentas didacticas SOLO para el perfil "lab". Nunca deben existir en un servidor publico.
 * Las claves vienen de LAB_ADMIN_PASSWORD / LAB_USER_PASSWORD; si faltan se generan al azar
 * y se escriben una vez en el log de arranque.
 */
@Component
@Profile({"lab", "test"})
public class DatosSeguridadIniciales implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatosSeguridadIniciales.class);

    private final RolRepository roles;
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final String claveAdmin;
    private final String claveUser;

    public DatosSeguridadIniciales(RolRepository roles, UsuarioRepository usuarios, PasswordEncoder encoder,
                                   @Value("${app.lab.admin-password:}") String claveAdmin,
                                   @Value("${app.lab.user-password:}") String claveUser) {
        this.roles = roles;
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.claveAdmin = claveAdmin;
        this.claveUser = claveUser;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Rol rolUser = roles.findByNombre("ROLE_USER").orElseGet(() -> roles.save(new Rol("ROLE_USER")));
        Rol rolAdmin = roles.findByNombre("ROLE_ADMIN").orElseGet(() -> roles.save(new Rol("ROLE_ADMIN")));

        crear("user", claveUser, Set.of(rolUser));
        crear("admin", claveAdmin, Set.of(rolUser, rolAdmin));
    }

    private void crear(String username, String clave, Set<Rol> rolesUsuario) {
        if (usuarios.findByUsername(username).isPresent()) {
            return;
        }
        String efectiva = clave;
        if (efectiva == null || efectiva.isBlank()) {
            byte[] raw = new byte[12];
            new SecureRandom().nextBytes(raw);
            efectiva = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
            log.warn("Cuenta de laboratorio '{}' creada con clave generada: {}", username, efectiva);
        }
        usuarios.save(new Usuario(username, encoder.encode(efectiva), rolesUsuario));
    }
}
