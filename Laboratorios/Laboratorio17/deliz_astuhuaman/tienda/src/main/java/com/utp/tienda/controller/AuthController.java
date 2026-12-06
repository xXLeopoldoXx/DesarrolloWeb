package com.utp.tienda.controller;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.utp.tienda.dto.LoginRequest;
import com.utp.tienda.dto.PerfilResponse;
import com.utp.tienda.dto.TokenResponse;
import com.utp.tienda.security.TokenService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager manager;
    private final TokenService tokens;

    public AuthController(AuthenticationManager manager, TokenService tokens) {
        this.manager = manager;
        this.tokens = tokens;
    }

    @PostMapping("/login")
    public TokenResponse login(@Valid @RequestBody LoginRequest datos) {
        Authentication auth = manager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(datos.username(), datos.password()));
        return new TokenResponse(tokens.crearToken(auth), "Bearer", tokens.expiresInSeconds());
    }

    @GetMapping("/me")
    public PerfilResponse me(@AuthenticationPrincipal Jwt jwt) {
        return new PerfilResponse(jwt.getSubject(), jwt.getClaimAsStringList("roles"));
    }
}
