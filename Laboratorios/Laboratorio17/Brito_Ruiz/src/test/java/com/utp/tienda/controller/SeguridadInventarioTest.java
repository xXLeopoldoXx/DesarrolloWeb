package com.utp.tienda.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.utp.tienda.config.CorsConfig;
import com.utp.tienda.config.SecurityConfig;
import com.utp.tienda.exception.ReglaNegocioException;
import com.utp.tienda.model.Producto;
import com.utp.tienda.security.TokenService;
import com.utp.tienda.service.AdminResumenService;
import com.utp.tienda.service.ProductoService;

/**
 * Matriz de la Semana 15 sin base de datos: 401 sin token, 403 con rol insuficiente,
 * 200 para ADMIN, 400 por datos inválidos y preflight CORS solo para el origen permitido.
 */
@WebMvcTest({ProductoController.class, InventarioController.class, AdminController.class})
@Import({SecurityConfig.class, CorsConfig.class})
class SeguridadInventarioTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ProductoService productos;
    @MockitoBean
    private AdminResumenService resumen;
    @MockitoBean
    private TokenService tokens;
    @MockitoBean
    private JwtDecoder jwtDecoder;
    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void p11_catalogoSinToken_responde401() throws Exception {
        mvc.perform(get("/api/productos")).andExpect(status().isUnauthorized());
        verifyNoInteractions(productos);
    }

    @Test
    @WithMockUser(roles = "USER")
    void p03_userConsultaElCatalogo_200() throws Exception {
        when(productos.listar()).thenReturn(List.of(new Producto("Mouse", "Tecnologia", new BigDecimal("90.00"), 5)));

        mvc.perform(get("/api/productos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nombre").value("Mouse"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void p04_userFiltraPorRango_200() throws Exception {
        when(productos.buscarPorRango(any(), any())).thenReturn(List.of());

        mvc.perform(get("/api/productos/precio").param("min", "100").param("max", "1000"))
                .andExpect(status().isOk());
        verify(productos).buscarPorRango(new BigDecimal("100"), new BigDecimal("1000"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void p10_userIntentaUnaSalida_403_sinTocarElInventario() throws Exception {
        mvc.perform(post("/api/inventario/1/salida").param("cantidad", "2"))
                .andExpect(status().isForbidden());
        verifyNoInteractions(productos);
    }

    @Test
    @WithMockUser(roles = "USER")
    void userNoVeElResumenAdministrativo_403() throws Exception {
        mvc.perform(get("/api/admin/resumen")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN", "USER"})
    void p07_adminRegistraUnaSalida_200() throws Exception {
        Producto actualizado = new Producto("Mouse", "Tecnologia", new BigDecimal("90.00"), 3);
        when(productos.registrarSalida(1L, 2)).thenReturn(actualizado);

        mvc.perform(post("/api/inventario/1/salida").param("cantidad", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(3));
        verify(productos).registrarSalida(eq(1L), eq(2));
    }

    @Test
    @WithMockUser(roles = {"ADMIN", "USER"})
    void p08_cantidadDecimalOAusente_400() throws Exception {
        mvc.perform(post("/api/inventario/1/salida").param("cantidad", "1.5")).andExpect(status().isBadRequest());
        mvc.perform(post("/api/inventario/1/salida")).andExpect(status().isBadRequest());
        verifyNoInteractions(productos);
    }

    @Test
    @WithMockUser(roles = {"ADMIN", "USER"})
    void p09_salidaMayorAlStock_400ConMensaje() throws Exception {
        when(productos.registrarSalida(1L, 99)).thenThrow(new ReglaNegocioException("Stock insuficiente. Disponible: 5"));

        mvc.perform(post("/api/inventario/1/salida").param("cantidad", "99"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Stock insuficiente. Disponible: 5"));
    }

    @Test
    void preflightDesdeElOrigenDeAngular_esAceptado() throws Exception {
        mvc.perform(options("/api/inventario/1/salida")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));
    }

    @Test
    void preflightDesdeOtroOrigen_esRechazado() throws Exception {
        mvc.perform(options("/api/productos")
                        .header("Origin", "http://sitio-ajeno.test")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }
}
