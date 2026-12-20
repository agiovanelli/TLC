package org.testlang.api.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.testlang.api.dto.response.ApiErrorResponse;

// Uniforma gli errori HTTP senza esporre i dettagli interni dell'applicazione.
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger LOGGER =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception exception,
            Object body,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request) {

        if (status.is5xxServerError() && status.value() != 501) {
            LOGGER.error("Server error while handling an API request", exception);
        }

        // Mantiene lo stato HTTP e gli header prodotti da Spring MVC.
        return super.handleExceptionInternal(
                exception, createError(status), headers, status, request);
    }

    @ExceptionHandler(InvalidMultipartRequestException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidMultipartRequest(
            InvalidMultipartRequestException exception) {
        // Il messaggio proviene da controlli interni, non dal contenuto ricevuto.
        return ResponseEntity.badRequest().body(new ApiErrorResponse(
                400, "BAD_REQUEST", exception.getMessage()));
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<Object> handleMalformedMultipart(
            MultipartException exception, WebRequest request) {
        return handleExceptionInternal(exception, null, new HttpHeaders(),
                HttpStatus.BAD_REQUEST, request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleUnexpectedException(
            Exception exception, WebRequest request) {

        return handleExceptionInternal(
                exception, null, new HttpHeaders(),
                HttpStatus.INTERNAL_SERVER_ERROR, request);
    }

    private ApiErrorResponse createError(HttpStatusCode status) {
        int value = status.value();

        return switch (value) {
            case 400 -> new ApiErrorResponse(value, "BAD_REQUEST",
                    "The request is invalid.");
            case 404 -> new ApiErrorResponse(value, "NOT_FOUND",
                    "The requested resource was not found.");
            case 405 -> new ApiErrorResponse(value, "METHOD_NOT_ALLOWED",
                    "The HTTP method is not allowed.");
            case 406 -> new ApiErrorResponse(value, "NOT_ACCEPTABLE",
                    "The requested response format is not supported.");
            case 409 -> new ApiErrorResponse(value, "CONFLICT",
                    "The request conflicts with the current state.");
            case 413 -> new ApiErrorResponse(value, "PAYLOAD_TOO_LARGE",
                    "The request exceeds the configured size limit.");
            case 415 -> new ApiErrorResponse(value, "UNSUPPORTED_MEDIA_TYPE",
                    "The request format is not supported.");
            case 501 -> new ApiErrorResponse(value, "NOT_IMPLEMENTED",
                    "The requested operation is not implemented.");
            case 503 -> new ApiErrorResponse(value, "SERVICE_UNAVAILABLE",
                    "The service is temporarily unavailable.");
            default -> status.is5xxServerError()
                    ? new ApiErrorResponse(value, "INTERNAL_ERROR",
                            "An unexpected server error occurred.")
                    : new ApiErrorResponse(value, "HTTP_ERROR",
                            "The request could not be completed.");
        };
    }
}
