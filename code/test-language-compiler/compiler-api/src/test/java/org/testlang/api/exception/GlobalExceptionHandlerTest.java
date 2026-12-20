package org.testlang.api.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.context.request.ServletWebRequest;
import org.testlang.api.dto.response.ApiErrorResponse;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    private ServletWebRequest request() {
        return new ServletWebRequest(new MockHttpServletRequest(), new MockHttpServletResponse());
    }

    @Test
    void shouldReturnPayloadTooLargeError() {
        ResponseEntity<Object> response = handler.handleExceptionInternal(
                new IllegalArgumentException("Internal size details"), null,
                new HttpHeaders(), HttpStatus.valueOf(413), request());

        assertNotNull(response);
        assertEquals(413, response.getStatusCode().value());
        assertEquals(new ApiErrorResponse(413, "PAYLOAD_TOO_LARGE",
                "The request exceeds the configured size limit."), response.getBody());
    }

    @Test
    void shouldHideUnexpectedExceptionDetails() {
        ResponseEntity<Object> response = handler.handleUnexpectedException(
                new IllegalStateException("Internal error details"), request());

        assertNotNull(response);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals(new ApiErrorResponse(500, "INTERNAL_ERROR",
                "An unexpected server error occurred."), response.getBody());
    }
}
