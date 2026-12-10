package com.utp.productosapi.security;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            UserDetailsService users,
            PasswordEncoder passwords) {

        var provider = new DaoAuthenticationProvider(users);
        provider.setPasswordEncoder(passwords);

        return new ProviderManager(provider);
    }

    // LABORATORIO 15: Integracion Angular y Spring Boot
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(
            List.of("http://localhost:4200")
        );

        config.setAllowedMethods(
            List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        config.setAllowedHeaders(
            List.of("Authorization", "Content-Type", "Accept")
        );

        config.setAllowCredentials(false);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/api/**", config);

        return source;
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {

        var authorities = new JwtGrantedAuthoritiesConverter();

        authorities.setAuthoritiesClaimName("roles");
        authorities.setAuthorityPrefix("");

        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authorities);

        return converter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationConverter converter)
            throws Exception {

        http
            .cors(cors -> cors.configurationSource(
                corsConfigurationSource()
            ))

            .csrf(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // Login publico
                .requestMatchers(
                    HttpMethod.POST, "/api/auth/login"
                ).permitAll()

                // Endpoints publicos
                .requestMatchers(
                    "/api/publico/**"
                ).permitAll()

                // Usuario autenticado
                .requestMatchers(
                    HttpMethod.GET, "/api/auth/me"
                ).authenticated()

                // Endpoints administrativos
                .requestMatchers(
                    "/api/admin/**"
                ).hasRole("ADMIN")

                // Operaciones de inventario
                .requestMatchers(
                    "/api/inventario/**"
                ).hasRole("ADMIN")

                // Consultas: USER y ADMIN
                .requestMatchers(
                    HttpMethod.GET, "/api/productos/**"
                ).hasAnyRole("USER", "ADMIN")

                // Registro: solo ADMIN
                .requestMatchers(
                    HttpMethod.POST, "/api/productos/**"
                ).hasRole("ADMIN")

                // Actualizacion: solo ADMIN
                .requestMatchers(
                    HttpMethod.PUT, "/api/productos/**"
                ).hasRole("ADMIN")

                // Actualizacion parcial: solo ADMIN
                .requestMatchers(
                    HttpMethod.PATCH, "/api/productos/**"
                ).hasRole("ADMIN")

                // Eliminacion: solo ADMIN
                .requestMatchers(
                    HttpMethod.DELETE, "/api/productos/**"
                ).hasRole("ADMIN")

                .anyRequest().authenticated()
            )

            .oauth2ResourceServer(oauth2 ->
                oauth2.jwt(jwt ->
                    jwt.jwtAuthenticationConverter(converter)
                )
            );

        return http.build();
    }
}