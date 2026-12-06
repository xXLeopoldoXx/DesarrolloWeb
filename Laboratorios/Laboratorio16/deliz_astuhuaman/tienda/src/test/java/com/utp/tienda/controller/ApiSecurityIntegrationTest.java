package com.utp.tienda.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.utp.tienda.model.Producto;
import com.utp.tienda.repository.MovimientoInventarioRepository;
import com.utp.tienda.repository.ProductoRepository;

/** Matriz de pruebas de la guia de la semana 15 (P01 a P15) sobre la API real con H2. */
@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
class ApiSecurityIntegrationTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ProductoRepository productos;
    @Autowired
    private MovimientoInventarioRepository movimientos;

    private String login(String usuario, String clave) throws Exception {
        String json = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + usuario + "\",\"password\":\"" + clave + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.replaceAll(".*\"accessToken\":\"([^\"]+)\".*", "$1");
    }

    private String admin() throws Exception {
        return "Bearer " + login("admin", "clave-admin-de-pruebas");
    }

    private String user() throws Exception {
        return "Bearer " + login("user", "clave-user-de-pruebas");
    }

    private Producto productoConStock(int stock) {
        return productos.save(new Producto("Producto de prueba", "Pruebas", new BigDecimal("150.00"), stock));
    }

    @Test // P01
    void loginCorrectoEntregaJwtYPerfil() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"clave-admin-de-pruebas\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresInSeconds").value(1800));

        mvc.perform(get("/api/auth/me").header(HttpHeaders.AUTHORIZATION, admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("admin"))
                .andExpect(jsonPath("$.roles[?(@=='ROLE_ADMIN')]").exists());
    }

    @Test // P02
    void loginConClaveIncorrectaDevuelve401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"incorrecta\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.codigo").value("CREDENCIALES_INVALIDAS"));
    }

    @Test // P03
    void userPuedeListarProductos() throws Exception {
        productoConStock(5);
        mvc.perform(get("/api/productos").header(HttpHeaders.AUTHORIZATION, user()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test // P04
    void rangoDePreciosFiltraConJpql() throws Exception {
        productos.save(new Producto("Barato", "Pruebas", new BigDecimal("10.00"), 1));
        productos.save(new Producto("En rango", "Pruebas", new BigDecimal("500.00"), 1));
        mvc.perform(get("/api/productos/rango?min=400&max=600").header(HttpHeaders.AUTHORIZATION, user()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.nombre=='En rango')]").exists())
                .andExpect(jsonPath("$[?(@.nombre=='Barato')]").doesNotExist());
    }

    @Test // P05 y P06
    void adminCreaProductoYSeValidaElNombreVacio() throws Exception {
        mvc.perform(post("/api/productos").header(HttpHeaders.AUTHORIZATION, admin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Webcam\",\"categoria\":\"Tecnología\",\"precio\":120.5,\"stock\":4}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.stock").value(4));

        mvc.perform(post("/api/productos").header(HttpHeaders.AUTHORIZATION, admin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"  \",\"categoria\":\"Tecnología\",\"precio\":120.5,\"stock\":4}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACION"));
    }

    @Test // P07
    void salidaValidaReduceElStockExactamente() throws Exception {
        Producto p = productoConStock(10);
        long antes = movimientos.count();
        mvc.perform(post("/api/inventario/{id}/salida?cantidad=2", p.getId())
                        .header(HttpHeaders.AUTHORIZATION, admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(8));
        assertEquals(8, productos.findById(p.getId()).orElseThrow().getStock());
        assertEquals(antes + 1, movimientos.count());
    }

    @Test // P08
    void cantidadCeroNegativaODecimalSeRechaza() throws Exception {
        Producto p = productoConStock(10);
        for (String cantidad : new String[] {"0", "-3", "2.5", "abc"}) {
            mvc.perform(post("/api/inventario/{id}/salida?cantidad=" + cantidad, p.getId())
                            .header(HttpHeaders.AUTHORIZATION, admin()))
                    .andExpect(status().isBadRequest());
        }
        assertEquals(10, productos.findById(p.getId()).orElseThrow().getStock());
    }

    @Test // P09
    void salidaMayorAlStockDevuelve409SinCambios() throws Exception {
        Producto p = productoConStock(3);
        long antes = movimientos.count();
        mvc.perform(post("/api/inventario/{id}/salida?cantidad=4", p.getId())
                        .header(HttpHeaders.AUTHORIZATION, admin()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.codigo").value("STOCK_INSUFICIENTE"));
        assertEquals(3, productos.findById(p.getId()).orElseThrow().getStock());
        assertEquals(antes, movimientos.count());
    }

    @Test // P10
    void userNoPuedeRegistrarSalidaYNoSeModificaLaBase() throws Exception {
        Producto p = productoConStock(5);
        mvc.perform(post("/api/inventario/{id}/salida?cantidad=1", p.getId())
                        .header(HttpHeaders.AUTHORIZATION, user()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.codigo").value("SIN_PERMISO"));
        assertEquals(5, productos.findById(p.getId()).orElseThrow().getStock());
    }

    @Test // P11
    void catalogoSinTokenDevuelve401() throws Exception {
        mvc.perform(get("/api/productos"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.codigo").value("NO_AUTENTICADO"));
    }

    @Test // P12
    void tokenManipuladoDevuelve401() throws Exception {
        String token = login("admin", "clave-admin-de-pruebas");
        String manipulado = token.substring(0, token.length() - 3) + "abc";
        mvc.perform(get("/api/productos").header(HttpHeaders.AUTHORIZATION, "Bearer " + manipulado))
                .andExpect(status().isUnauthorized());
    }

    @Test // P13
    void rutaInexistenteConTokenDevuelve404() throws Exception {
        mvc.perform(get("/api/no-existe").header(HttpHeaders.AUTHORIZATION, admin()))
                .andExpect(status().isNotFound());
    }

    @Test
    void adminVeElResumenYUserNo() throws Exception {
        mvc.perform(get("/api/admin/resumen").header(HttpHeaders.AUTHORIZATION, admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProductos").exists());
        mvc.perform(get("/api/admin/resumen").header(HttpHeaders.AUTHORIZATION, user()))
                .andExpect(status().isForbidden());
    }
}
