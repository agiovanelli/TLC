package org.testlang.api.exception;

// Indica un errore nel formato o nella coerenza della richiesta.
public class InvalidMultipartRequestException extends RuntimeException {
    public InvalidMultipartRequestException(String message) {
        super(message);
    }
}
