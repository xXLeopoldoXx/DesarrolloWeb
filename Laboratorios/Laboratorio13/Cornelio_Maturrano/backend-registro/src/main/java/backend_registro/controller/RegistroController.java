package backend_registro.controller;

import backend_registro.dto.RegistroRequest;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/registros")
@CrossOrigin(origins = "http://localhost:4200")
public class RegistroController {

    @PostMapping
    public ResponseEntity<Map<String, Object>> registrar(
            @Valid @RequestBody RegistroRequest registro) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                    "mensaje", "Registro realizado correctamente",
                    "nombre", registro.nombre(),
                    "exito", true
                ));
    }
}