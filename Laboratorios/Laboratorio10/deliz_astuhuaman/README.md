# Laboratorio 10: Integración del back-end seguro con Spring Boot
**Estudiante:** Nataly Astuhuaman Deliz (`deliz_astuhuaman`)  
**Curso:** Desarrollo Web Integrado — Universidad Tecnológica del Perú (UTP)

---

## 1. Objetivo
Consolidar e integrar los componentes desarrollados a lo largo de la Unidad 2 (Semanas 6 a 9) para demostrar una solución back-end RESTful completa, persistente, transaccional y segura con Spring Boot, JPA/Hibernate, consultas JPQL, control transaccional de inventario con rollback, roles y permisos, y autenticación JWT para la entrega de APF2.

---

## 2. Arquitectura
Arquitectura en capas (Layered Architecture):
```
Cliente / Postman
      │ Authorization: Bearer <JWT>
      ▼
SecurityFilterChain + JwtDecoder
      │ Authentication + Authorities (ROLE_USER / ROLE_ADMIN)
      ▼
@RestController (AuthController, ProductoController, InventarioController, AdminController)
      ▼
@Service (ProductoService, InventarioService, AdminResumenService, TokenService)
      │ @Transactional (reglas de negocio, atomicidad y rollback)
      ▼
JpaRepository + Consultas JPQL (ProductoRepository, MovimientoStockRepository, UsuarioRepository, RolRepository)
      ▼
Hibernate / JPA
      ▼
Base de datos MySQL (tienda_db)
```

---

## 3. Requisitos
- **Java:** Versión 21 o superior (Java 25 compatible).
- **Maven:** 3.9+ o el wrapper incluido (`./mvnw`).
- **MySQL:** 8.0+ con la base de datos `tienda_db`.
- **Postman:** Para pruebas end-to-end de los endpoints REST y cabeceras JWT.

---

## 4. Variables de entorno
Para proteger credenciales sensibles (no colocar claves en el repositorio):
- `DB_PASSWORD`: Contraseña del usuario MySQL (`root`).
- `JWT_SECRET_BASE64`: Clave secreta codificada en Base64 de al menos 32 bytes (256 bits) para la firma HMAC-SHA256 de los tokens JWT.

---

## 5. Base de datos
Esquema de persistencia con JPA (`ddl-auto=update`):
- `productos`: `id`, `nombre`, `categoria`, `precio`, `stock`.
- `movimientos_stock`: `id`, `producto_id`, `tipo` (`SALIDA`), `cantidad`, `fecha`.
- `usuarios`: `id`, `username`, `password` (BCrypt hash), `activo`.
- `roles`: `id`, `nombre` (`ROLE_USER`, `ROLE_ADMIN`).
- `usuarios_roles`: Relación many-to-many entre usuarios y roles.

---

## 6. Ejecución
En Windows PowerShell:
```powershell
$env:DB_PASSWORD="tu_password_mysql"
$env:JWT_SECRET_BASE64="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="
./mvnw spring-boot:run
```

---

## 7. Endpoints y Políticas de Seguridad
| Operación | Método y Ruta | Acceso Esperado |
|---|---|---|
| Iniciar sesión | `POST /api/auth/login` | Público |
| Consultar perfil | `GET /api/auth/me` | JWT válido (`ROLE_USER` o `ROLE_ADMIN`) |
| Listar productos | `GET /api/productos` | `ROLE_USER` o `ROLE_ADMIN` |
| Buscar por rango (JPQL) | `GET /api/productos/rango?min=&max=` | `ROLE_USER` o `ROLE_ADMIN` |
| Crear producto | `POST /api/productos` | Solo `ROLE_ADMIN` |
| Actualizar producto | `PUT /api/productos/{id}` | Solo `ROLE_ADMIN` |
| Eliminar producto | `DELETE /api/productos/{id}` | Solo `ROLE_ADMIN` |
| Registrar salida inventario | `POST /api/inventario/{id}/salida?cantidad=` | Solo `ROLE_ADMIN` |
| Resumen administrativo | `GET /api/admin/resumen` | Solo `ROLE_ADMIN` |

---

## 8. Usuarios de prueba
- **Usuario Estándar:** `usuario` / `Usuario123*` (`ROLE_USER`).
- **Administrador:** `admin` / `Admin123*` (`ROLE_ADMIN`, `ROLE_USER`).

---

## 9. Pruebas Automatizadas
Para ejecutar las pruebas:
```bash
./mvnw clean test
```
Incluye pruebas con `@WebMvcTest` y tokens JWT simulados (`AdminControllerSecurityTest`) para verificar:
- `ROLE_ADMIN` accede a `/api/admin/resumen` (200 OK).
- `ROLE_USER` recibe 403 Forbidden.
- Solicitud sin token recibe 401 Unauthorized.
- Pruebas unitarias de servicio (`InventarioServiceTest`) para validar lógica transaccional y validaciones.

---

## 10. Evidencias de Transacción y Calidad (Quality Gate)
- **Operación Transaccional (`@Transactional`):** `InventarioService.registrarSalida` actualiza el stock del producto mediante *dirty checking* y crea un registro de `MovimientoStock` en una sola unidad atómica.
- **Rollback:** Si se solicita una cantidad superior al stock disponible, se lanza `StockInsuficienteException` (mapeada a HTTP 409 Conflict) y se cancela cualquier cambio en la base de datos.
- **Empaquetado:**
```bash
./mvnw clean package
# Genera el artefacto ejecutable en target/tienda-0.0.1-SNAPSHOT.jar
```
