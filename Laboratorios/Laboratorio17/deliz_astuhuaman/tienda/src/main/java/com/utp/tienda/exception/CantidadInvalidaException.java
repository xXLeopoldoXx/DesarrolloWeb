package com.utp.tienda.exception;

public class CantidadInvalidaException extends RuntimeException {

    public CantidadInvalidaException() {
        super("La cantidad debe ser un entero mayor que cero");
    }
}
