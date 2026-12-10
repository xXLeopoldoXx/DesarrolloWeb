package com.utp.productosapi.exception;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    // ERROR 404: RECURSO NO ENCONTRADO
    @ExceptionHandler(RecursoNoEncontradoException.class)
    public ResponseEntity<Map<String, Object>> noEncontrado(
            RecursoNoEncontradoException ex) {

        return respuesta(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    // ERROR 400: REGLA DE NEGOCIO
    @ExceptionHandler(ReglaNegocioException.class)
    public ResponseEntity<Map<String, Object>> reglaNegocio(
            ReglaNegocioException ex) {

        return respuesta(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // ERROR 400: ARGUMENTO INVALIDO
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> argumentoInvalido(
            IllegalArgumentException ex) {

        return respuesta(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // ERROR 409: STOCK INSUFICIENTE
    @ExceptionHandler(StockInsuficienteException.class)
    public ResponseEntity<Map<String, Object>> stockInsuficiente(
            StockInsuficienteException ex) {

        return respuesta(HttpStatus.CONFLICT, ex.getMessage());
    }

    // ERROR 500: ERROR SIMULADO PARA ROLLBACK
    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> errorSimulado(
            IllegalStateException ex) {

        return respuesta(
            HttpStatus.INTERNAL_SERVER_ERROR,
            ex.getMessage()
        );
    }

    // LABORATORIO 16: ERROR DE VALIDACION
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> validacion(
            MethodArgumentNotValidException ex) {

        String mensaje = ex.getBindingResult()
            .getFieldErrors()
            .stream()
            .map(error -> error.getField() + ": "
                + error.getDefaultMessage())
            .collect(Collectors.joining("; "));

        return respuestaIntegracion("VALIDACION", mensaje);
    }

    // LABORATORIO 16: JSON INVALIDO
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> jsonInvalido(
            HttpMessageNotReadableException ex) {

        return respuestaIntegracion(
            "JSON_INVALIDO",
            "JSON incorrecto. Verifique los campos, tipos y fechas yyyy-MM-dd."
        );
    }

    // RESPUESTA DE ERRORES DE INTEGRACION
    private ResponseEntity<Map<String, Object>> respuestaIntegracion(
            String codigo, String mensaje) {

        return ResponseEntity.badRequest().body(Map.of(
            "codigo", codigo,
            "mensaje", mensaje,
            "message", mensaje,
            "fecha", LocalDateTime.now().toString(),
            "status", 400
        ));
    }

    // RESPUESTA ORIGINAL
    private ResponseEntity<Map<String, Object>> respuesta(
            HttpStatus status, String mensaje) {

        return ResponseEntity.status(status).body(Map.of(
            "timestamp", LocalDateTime.now().toString(),
            "status", status.value(),
            "error", status.getReasonPhrase(),
            "message", mensaje != null
                ? mensaje
                : status.getReasonPhrase()
        ));
    }
}