package org.testlang.api.controller;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.skyscreamer.jsonassert.JSONAssert;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

// Verifica il contratto HTTP usando un server reale su una porta di test.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CompilerStatusControllerTest {

    @Value("${local.server.port}")
    private int port;

    private final HttpClient client = HttpClient.newHttpClient();

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .timeout(Duration.ofSeconds(10))
                .header("Accept", "application/json");
    }

    @Test
    void shouldReturnCurrentStatusAndCapabilities() throws Exception {
        HttpResponse<String> response = client.send(
                request("/api/compiler/status").GET().build(),
                HttpResponse.BodyHandlers.ofString());

        assertEquals(200, response.statusCode());
        assertTrue(response.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        JSONAssert.assertEquals("""
                {
                    "status": "UP",
                    "apiVersion": "1",
                    "capabilities": {
                        "discoverLibraries": false,
                        "analyze": false,
                        "generate": false,
                        "run": false
                    }
                }
                """, response.body(), true);
    }

    @Test
    void shouldReturnStructuredNotFoundError() throws Exception {
        HttpResponse<String> response = client.send(
                request("/api/compiler/nonexistent").GET().build(),
                HttpResponse.BodyHandlers.ofString());

        assertEquals(404, response.statusCode());
        JSONAssert.assertEquals("""
                {
                    "status": 404,
                    "code": "NOT_FOUND",
                    "message": "The requested resource was not found."
                }
                """, response.body(), true);
    }

    @Test
    void shouldReturnStructuredMethodNotAllowedError() throws Exception {
        HttpResponse<String> response = client.send(
                request("/api/compiler/status")
                        .POST(HttpRequest.BodyPublishers.noBody()).build(),
                HttpResponse.BodyHandlers.ofString());

        assertEquals(405, response.statusCode());
        assertTrue(response.headers().firstValue("Allow").orElse("").contains("GET"));
        JSONAssert.assertEquals("""
                {
                    "status": 405,
                    "code": "METHOD_NOT_ALLOWED",
                    "message": "The HTTP method is not allowed."
                }
                """, response.body(), true);
    }

    @Test
    void shouldAllowPreflightFromLocalFrontend() throws Exception {
        HttpResponse<String> response = client.send(
                request("/api/compiler/status")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET")
                        .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build(),
                HttpResponse.BodyHandlers.ofString());

        assertTrue(response.statusCode() >= 200 && response.statusCode() < 300);
        assertEquals("http://localhost:5173",
                response.headers().firstValue("Access-Control-Allow-Origin").orElse(""));
    }
}
