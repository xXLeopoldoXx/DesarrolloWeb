package com.utp.tienda.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.utp.tienda.config.CorsConfig;
import com.utp.tienda.config.SecurityConfig;
import com.utp.tienda.security.TokenService;

/** Matriz T02–T10 de la Semana 16 sin base de datos. */
@WebMvcTest(IntegracionController.class)
@Import({SecurityConfig.class, CorsConfig.class})
class IntegracionControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private TokenService tokens;
    @MockitoBean
    private JwtDecoder jwtDecoder;
    @MockitoBean
    private UserDetailsService userDetailsService;

    private ResultActions validar(String json) throws Exception {
        return mvc.perform(post("/api/diagnostico/validar").contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void t03_estadoSinJwt_401() throws Exception {
        mvc.perform(get("/api/diagnostico/estado")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "USER")
    void t02_estadoConSesion_200Operativo() throws Exception {
        mvc.perform(get("/api/diagnostico/estado"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("OPERATIVO"))
                .andExpect(jsonPath("$.servicio").value("Tienda UTP API"))
                .andExpect(jsonPath("$.fecha").isString());
    }

    @Test
    @WithMockUser(roles = "USER")
    void t05_postValido_devuelveFechaIsoYNumeroSinComillas() throws Exception {
        validar("{\"nombre\":\"Prueba integral\",\"monto\":125.50,\"fecha\":\"2026-10-01\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mensaje").value("Datos recibidos y validados"))
                .andExpect(jsonPath("$.fecha").value("2026-10-01"))
                .andExpect(jsonPath("$.monto").value(125.50))
                .andExpect(jsonPath("$.correo").doesNotExist());
    }

    @Test
    @WithMockUser(roles = "USER")
    void t06_nombreDeUnCaracter_400Validacion() throws Exception {
        validar("{\"nombre\":\"A\",\"monto\":10,\"fecha\":\"2026-10-01\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"))
                .andExpect(jsonPath("$.mensaje").value("nombre: debe tener al menos 3 caracteres"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void t07_montoNegativo_400Validacion() throws Exception {
        validar("{\"nombre\":\"Prueba\",\"monto\":-10,\"fecha\":\"2026-10-01\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void t08_fechaDdMmYyyy_400JsonInvalido() throws Exception {
        validar("{\"nombre\":\"Prueba de fecha\",\"monto\":50,\"fecha\":\"01/10/2026\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("JSON_INVALIDO"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void t09_sinMonto_400Validacion() throws Exception {
        validar("{\"nombre\":\"Prueba\",\"fecha\":\"2026-10-01\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"))
                .andExpect(jsonPath("$.mensaje").value("monto: es obligatorio"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void fechaFutura_400Validacion() throws Exception {
        validar("{\"nombre\":\"Prueba\",\"monto\":5,\"fecha\":\"2999-01-01\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje").value("fecha: no puede ser futura"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void retoIntermedio_correoOpcional() throws Exception {
        validar("{\"nombre\":\"Prueba\",\"monto\":5,\"fecha\":\"2026-10-01\",\"correo\":\"ana@utp.edu.pe\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value("ana@utp.edu.pe"));
        validar("{\"nombre\":\"Prueba\",\"monto\":5,\"fecha\":\"2026-10-01\",\"correo\":\"no-es-correo\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje").value("correo: no tiene un formato válido"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void t10_rutaMalEscritaConJwt_404() throws Exception {
        mvc.perform(get("/api/diagnosticos/estado")).andExpect(status().isNotFound());
    }
}
