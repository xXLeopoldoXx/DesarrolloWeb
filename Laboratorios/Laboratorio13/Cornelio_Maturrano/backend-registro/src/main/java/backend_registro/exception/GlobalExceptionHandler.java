package backend_registro.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> manejarValidaciones(
            MethodArgumentNotValidException ex) {

        Map<String, String> errores = new LinkedHashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(error ->
            errores.putIfAbsent(
                error.getField(),
                error.getDefaultMessage()
            )
        );

        ex.getBindingResult().getGlobalErrors().forEach(error ->
            errores.putIfAbsent(
                error.getObjectName(),
                error.getDefaultMessage()
            )
        );

        Map<String, Object> respuesta = new LinkedHashMap<>();

        respuesta.put("exito", false);
        respuesta.put("mensaje", "Error de validación");
        respuesta.put("errores", errores);

        return ResponseEntity.badRequest().body(respuesta);
    }
}