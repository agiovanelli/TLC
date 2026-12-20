package org.testlang.api.dto.response;

// Formato comune degli errori HTTP gestiti dal backend.
public record ApiErrorResponse(
        int status,
        String code,
        String message) {
}
