package com.utp.tienda.controller;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.utp.tienda.config.SecurityConfig;
import com.utp.tienda.dto.ResumenBackendResponse;
import com.utp.tienda.security.TokenService;
import com.utp.tienda.service.AdminResumenService;

@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
@EnableWebSecurity
class AdminControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminResumenService service;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @MockitoBean
    private TokenService tokenService;

    @Test
    void adminPuedeConsultarResumen() throws Exception {
        when(service.obtenerResumen())
                .thenReturn(new ResumenBackendResponse(5, 1, 3, "BACKEND_OPERATIVO"));

        mockMvc.perform(get("/api/admin/resumen")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProductos").value(5))
                .andExpect(jsonPath("$.estado").value("BACKEND_OPERATIVO"));
    }

    @Test
    void userNoPuedeConsultarResumen() throws Exception {
        mockMvc.perform(get("/api/admin/resumen")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_USER"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void sinTokenResponde401() throws Exception {
        mockMvc.perform(get("/api/admin/resumen"))
                .andExpect(status().isUnauthorized());
    }
}
