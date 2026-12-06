package com.utp.tienda.config;

import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Configuration
public class JwtConfig {

    private static final Logger log = LoggerFactory.getLogger(JwtConfig.class);

    @Bean
    public SecretKey jwtSecretKey(
            @Value("${app.jwt.secret-base64:}") String value,
            @Value("${app.jwt.allow-ephemeral:false}") boolean permitirEfimera) {

        byte[] raw;
        if (value == null || value.isBlank()) {
            if (!permitirEfimera) {
                throw new IllegalStateException(
                        "Defina JWT_SECRET_BASE64 (Base64 de 32 bytes o más). No se versiona.");
            }
            raw = new byte[32];
            new SecureRandom().nextBytes(raw);
            log.warn("JWT: usando una clave efímera; los tokens dejan de valer al reiniciar.");
        } else {
            raw = Base64.getDecoder().decode(value);
        }

        if (raw.length < 32) {
            throw new IllegalArgumentException("JWT: se requieren al menos 32 bytes");
        }
        return new SecretKeySpec(raw, "HmacSHA256");
    }

    @Bean
    public JwtEncoder jwtEncoder(SecretKey key) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(key));
    }

    @Bean
    public JwtDecoder jwtDecoder(SecretKey key, @Value("${app.jwt.issuer}") String issuer) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(key)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(issuer));
        return decoder;
    }
}
