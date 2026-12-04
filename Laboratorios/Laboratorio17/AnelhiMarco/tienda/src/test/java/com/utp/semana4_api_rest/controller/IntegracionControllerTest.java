package com.utp.semana4_api_rest.controller;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.utp.semana4_api_rest.security.TokenService;

@SpringBootTest
@ActiveProfiles({ "test", "dev" })
@AutoConfigureMockMvc
class IntegracionControllerTest {

    private static final String ESTADO = "/api/diagnostico/estado";
    private static final String VALIDAR = "/api/diagnostico/validar";
    private static final String ORIGEN = "http://localhost:4200";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private TokenService tokens;

    @ParameterizedTest
    @ValueSource(strings = { "ROLE_USER", "ROLE_ADMIN" })
    void estadoRespondeConJwtYFechaIso(String rol) throws Exception {
        mvc.perform(get(ESTADO).header(HttpHeaders.AUTHORIZATION, bearer(rol)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("OPERATIVO"))
                .andExpect(jsonPath("$.servicio").value("Tienda UTP API"))
                .andExpect(jsonPath("$.fecha").value(matchesPattern("\\d{4}-\\d{2}-\\d{2}")));
    }

    @Test
    void rechazaSolicitudesSinJwtOConJwtInvalido() throws Exception {
        mvc.perform(get(ESTADO).header(HttpHeaders.ORIGIN, ORIGEN))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, ORIGEN));

        mvc.perform(get(ESTADO).header(HttpHeaders.AUTHORIZATION, "Bearer jwt-ficticio-invalido"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void userSigueSinPermisoParaVerIndicadores() throws Exception {
        mvc.perform(get("/api/admin/resumen").header(HttpHeaders.AUTHORIZATION, bearer("ROLE_USER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void rutaIncorrectaConJwtDevuelve404() throws Exception {
        mvc.perform(get("/api/diagnosticos/estado")
                        .header(HttpHeaders.AUTHORIZATION, bearer("ROLE_USER")))
                .andExpect(status().isNotFound());
    }

    @Test
    void idaYVueltaConservaElMontoNumericoYLaFechaCalendario() throws Exception {
        mvc.perform(post(VALIDAR)
                        .header(HttpHeaders.AUTHORIZATION, bearer("ROLE_USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"  Prueba integral  ","monto":125.50,"fecha":"2026-10-01"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mensaje").value("Datos recibidos y validados"))
                .andExpect(jsonPath("$.nombre").value("Prueba integral"))
                .andExpect(jsonPath("$.monto").isNumber())
                .andExpect(jsonPath("$.monto").value(125.5))
                .andExpect(jsonPath("$.fecha").value("2026-10-01"))
                .andExpect(jsonPath("$.correo").doesNotExist());
    }

    @Test
    void respondeConCorreoCuandoSeProporciona() throws Exception {
        mvc.perform(post(VALIDAR)
                        .header(HttpHeaders.AUTHORIZATION, bearer("ROLE_USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"Prueba","monto":50,"fecha":"2026-10-01","correo":"muestra@example.test"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value("muestra@example.test"));
    }

    @ParameterizedTest
    @CsvSource(textBlock = """
            '{"nombre":"A","monto":50,"fecha":"2026-10-01"}', nombre
            '{"nombre":"Prueba","monto":-10,"fecha":"2026-10-01"}', monto
            '{"nombre":"Prueba","fecha":"2026-10-01"}', monto
            '{"nombre":"Prueba","monto":50,"fecha":"2099-10-01"}', fecha
            '{"nombre":"Prueba","monto":50,"fecha":"2026-10-01","correo":"incorrecto"}', correo
            """)
    void dtoRechazaCamposInvalidos(String json, String campo) throws Exception {
        mvc.perform(post(VALIDAR)
                        .header(HttpHeaders.AUTHORIZATION, bearer("ROLE_USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"))
                .andExpect(jsonPath("$.mensaje").value(containsString(campo)))
                .andExpect(jsonPath("$.fecha").isString());
    }

    @ParameterizedTest
    @ValueSource(strings = { "01/10/2026", "2026-02-30" })
    void fechaIncompatibleObtieneErrorDeJson(String fecha) throws Exception {
        mvc.perform(post(VALIDAR)
                        .header(HttpHeaders.AUTHORIZATION, bearer("ROLE_USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"Prueba","monto":50,"fecha":"%s"}
                                """.formatted(fecha)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("JSON_INVALIDO"));
    }

    @Test
    void aceptaPreflightDelOrigenPermitidoSinPedirJwt() throws Exception {
        mvc.perform(options(VALIDAR)
                        .header(HttpHeaders.ORIGIN, ORIGEN)
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, ORIGEN))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, containsString("POST")))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS, containsString("authorization")))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS, containsString("content-type")))
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS));
    }

    @Test
    void rechazaPreflightDeOrigenNoAutorizado() throws Exception {
        mvc.perform(options(VALIDAR)
                        .header(HttpHeaders.ORIGIN, "http://127.0.0.1:4200")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    private String bearer(String rol) {
        var auth = UsernamePasswordAuthenticationToken.authenticated(
                "cuenta-ficticia-lab17", null, List.of(new SimpleGrantedAuthority(rol)));
        return "Bearer " + tokens.crearToken(auth);
    }
}
