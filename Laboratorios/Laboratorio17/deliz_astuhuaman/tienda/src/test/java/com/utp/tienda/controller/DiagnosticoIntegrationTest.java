package com.utp.tienda.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Matriz T01-T13 de la guía de la semana 16 sobre la API real con H2. */
@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
class DiagnosticoIntegrationTest {

    @Autowired
    private MockMvc mvc;

    private String bearer(String usuario, String clave) throws Exception {
        String json = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + usuario + "\",\"password\":\"" + clave + "\"}"))
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.replaceAll(".*\"accessToken\":\"([^\"]+)\".*", "$1");
    }

    private String user() throws Exception {
        return bearer("user", "clave-user-de-pruebas");
    }

    private String validar(String body, String token) throws Exception {
        return mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andReturn().getResponse().getContentAsString();
    }

    @Test // T02
    void estadoConJwtValidoEsOperativo() throws Exception {
        mvc.perform(get("/api/diagnostico/estado").header(HttpHeaders.AUTHORIZATION, user()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("OPERATIVO"))
                .andExpect(jsonPath("$.servicio").value("Tienda UTP API"));
    }

    @Test // T03
    void estadoSinJwtDevuelve401() throws Exception {
        mvc.perform(get("/api/diagnostico/estado")).andExpect(status().isUnauthorized());
    }

    @Test // T04
    void estadoConJwtInvalidoDevuelve401() throws Exception {
        mvc.perform(get("/api/diagnostico/estado").header(HttpHeaders.AUTHORIZATION, "Bearer abc.def.ghi"))
                .andExpect(status().isUnauthorized());
    }

    @Test // T05
    void postValidoDevuelveFechaIsoYMontoNumerico() throws Exception {
        mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, user())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Prueba integral\",\"monto\":125.50,\"fecha\":\"2026-10-01\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mensaje").value("Datos recibidos y validados"))
                .andExpect(jsonPath("$.fecha").value("2026-10-01"))
                .andExpect(jsonPath("$.monto").value(125.50));
    }

    @Test // T06
    void nombreDeUnCaracterDevuelve400Validacion() throws Exception {
        mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, user())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"A\",\"monto\":10,\"fecha\":\"2026-10-01\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"));
    }

    @Test // T07
    void montoNegativoDevuelve400Validacion() throws Exception {
        mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, user())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Prueba\",\"monto\":-10,\"fecha\":\"2026-10-01\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"));
    }

    @Test // T08
    void fechaDdMmYyyyDevuelve400JsonInvalido() throws Exception {
        mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, user())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Prueba de fecha\",\"monto\":50,\"fecha\":\"01/10/2026\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("JSON_INVALIDO"));
    }

    @Test // T09
    void faltaElMontoDevuelve400Validacion() throws Exception {
        mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, user())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Sin monto\",\"fecha\":\"2026-10-01\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"));
    }

    @Test // T10
    void rutaIncorrectaConJwtDevuelve404() throws Exception {
        mvc.perform(get("/api/diagnosticos/estado").header(HttpHeaders.AUTHORIZATION, user()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.codigo").value("RUTA_NO_ENCONTRADA"));
    }

    @Test // T11
    void userNoPuedeUsarOperacionesDeAdmin() throws Exception {
        mvc.perform(get("/api/admin/resumen").header(HttpHeaders.AUTHORIZATION, user()))
                .andExpect(status().isForbidden());
    }

    @Test // T13 (origen permitido) y T12 (origen no permitido)
    void preflightCorsRespetaElOrigenExacto() throws Exception {
        mvc.perform(options("/api/diagnostico/validar")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));

        mvc.perform(options("/api/diagnostico/validar")
                        .header("Origin", "http://sitio-no-autorizado.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test // Reto intermedio: correo opcional
    void correoOpcionalSeValidaSoloSiSeEnvia() throws Exception {
        String ok = validar("{\"nombre\":\"Con correo\",\"monto\":5,\"fecha\":\"2026-10-01\",\"correo\":\"a@utp.edu.pe\"}", user());
        org.junit.jupiter.api.Assertions.assertTrue(ok.contains("a@utp.edu.pe"));

        mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, user())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Mal correo\",\"monto\":5,\"fecha\":\"2026-10-01\",\"correo\":\"no-es-correo\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"));

        mvc.perform(post("/api/diagnostico/validar").header(HttpHeaders.AUTHORIZATION, user())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Sin correo\",\"monto\":5,\"fecha\":\"2026-10-01\"}"))
                .andExpect(status().isOk());
    }
}
