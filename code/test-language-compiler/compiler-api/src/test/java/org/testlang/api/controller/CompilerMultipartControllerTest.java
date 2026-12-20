package org.testlang.api.controller;

import org.junit.jupiter.api.Test;
import org.testlang.api.library.fixtures.CounterFixture;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.jar.JarEntry;
import java.util.jar.JarOutputStream;
import org.skyscreamer.jsonassert.JSONAssert;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;

// Verifica il trasporto multipart sul server HTTP reale, con limiti ridotti solo nei test.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {"spring.servlet.multipart.max-file-size=8KB",
                "spring.servlet.multipart.max-request-size=32KB"})
class CompilerMultipartControllerTest {

    @Value("${local.server.port}")
    private int port;

    private final HttpClient client = HttpClient.newHttpClient();

    private static final String DISCOVERY = """
            {"requestId":"req","libraryRevision":0,
             "libraries":[{"libraryId":"lib","libraryName":"math.jar"}]}
            """;

    private static final String CONTEXT = """
            {"source":{"documentId":"doc","documentName":"test.tlc","sourceContent":""},
             "libraryRevision":0,"libraries":[]}
            """;

    private record Field(String name, String fileName, String contentType, byte[] value) {
        Field(String name, String fileName, String contentType, String value) {
            this(name, fileName, contentType, value.getBytes(StandardCharsets.UTF_8));
        }
    }

    private Field json(String value) {
        return new Field("request", "request.json", "application/json", value);
    }

    private Field library(String id, String value) {
        return new Field("library." + id, "math.jar", "application/octet-stream", value);
    }

    private HttpResponse<String> send(String operation, Field... fields) throws Exception {
        String boundary = "tlc-" + UUID.randomUUID();
        ByteArrayOutputStream body = new ByteArrayOutputStream();

        for (Field field : fields) {
            StringBuilder headers = new StringBuilder();
            headers.append("--").append(boundary).append("\r\n")
                    .append("Content-Disposition: form-data; name=\"")
                    .append(field.name()).append("\"");
            if (field.fileName() != null) {
                headers.append("; filename=\"").append(field.fileName()).append("\"");
            }
            headers.append("\r\nContent-Type: ").append(field.contentType()).append("\r\n\r\n");
            body.writeBytes(headers.toString().getBytes(StandardCharsets.UTF_8));
            body.writeBytes(field.value());
            body.writeBytes("\r\n".getBytes(StandardCharsets.UTF_8));
        }
        body.writeBytes(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

        return client.send(HttpRequest.newBuilder(
                        URI.create("http://127.0.0.1:" + port + "/api/compiler/" + operation))
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private void assertError(HttpResponse<String> response, int status, String code) throws Exception {
        assertEquals(status, response.statusCode(), response.body());
        JSONAssert.assertEquals("{\"status\":" + status + ",\"code\":\"" + code + "\"}",
                response.body(), false);
    }

    private void assertBad(HttpResponse<String> response) throws Exception {
        assertError(response, 400, "BAD_REQUEST");
    }

    @Test
    void validRequestsReachTheNotImplementedStage() throws Exception {
        assertError(send("analyze", json("{\"requestId\":\"req\",\"context\":" + CONTEXT + "}")),
                501, "NOT_IMPLEMENTED");
        assertError(send("generate", json("{\"requestId\":\"req\",\"context\":" + CONTEXT
                + ",\"configuration\":{\"strategy\":\"BOUNDARY\",\"maxCasesPerTest\":5}}")),
                501, "NOT_IMPLEMENTED");
        assertError(send("run", json("{\"requestId\":\"req\",\"context\":" + CONTEXT
                + ",\"generationId\":\"gen\",\"cases\":[{\"testId\":\"t\",\"caseId\":\"c\"}]}")),
                501, "NOT_IMPLEMENTED");
    }

    @Test
    void jsonPartMayAlsoBeSentWithoutFilename() throws Exception {
        assertInvalidArchive(send("discover-libraries",
                new Field("request", null, "application/json", DISCOVERY), library("lib", "data")));
    }

    private void assertInvalidArchive(HttpResponse<String> response) throws Exception {
        assertEquals(200, response.statusCode(), response.body());
        JSONAssert.assertEquals("""
                {"requestId":"req","libraryRevision":0,"libraries":[
                  {"libraryId":"lib","status":"ERROR","diagnostics":[{"code":"INVALID_ARCHIVE","severity":"error"}]}],
                  "functions":[]}
                """, response.body(), false);
    }

    @Test
    void corruptArchiveIsReportedInTheDiscoveryResponse() throws Exception {
        assertInvalidArchive(send("discover-libraries", json(DISCOVERY), library("lib", "data")));
    }

    @Test
    void validArchiveReturnsFunctionDescriptors() throws Exception {
        var output = new ByteArrayOutputStream();
        String entry = CounterFixture.class.getName().replace('.', '/') + ".class";
        try (var jar = new JarOutputStream(output)) {
            jar.putNextEntry(new JarEntry(entry));
            try (var input = CounterFixture.class.getResourceAsStream("/" + entry)) {
                input.transferTo(jar);
            }
            jar.closeEntry();
        }

        var response = send("discover-libraries", json(DISCOVERY),
                new Field("library.lib", "math.jar", "application/java-archive", output.toByteArray()));
        assertEquals(200, response.statusCode(), response.body());
        JSONAssert.assertEquals("""
                {"requestId":"req","libraryRevision":0,
                  "libraries":[{"libraryId":"lib","status":"READY","diagnostics":[]}],
                  "functions":[{"libraryId":"lib","className":"org.testlang.api.library.fixtures.CounterFixture",
                    "name":"increment","parameters":[],"returnType":"INTEGER","javaReturnType":"int",
                    "returnNullable":false}]}
                """, response.body(), false);
    }

    @Test
    void lexicalPreviewReturnsPartialAndRealTokens() throws Exception {
        String context = CONTEXT.replace("\"sourceContent\":\"\"", "\"sourceContent\":\"TEST\"");
        var response = send("analyze/lexical", json("{\"requestId\":\"req\",\"context\":" + context + "}"));
        assertEquals(200, response.statusCode(), response.body());
        JSONAssert.assertEquals("""
                {"requestId":"req","status":"PARTIAL","reports":{
                  "tokens":{"documentId":"doc","sourceContent":"TEST",
                    "tokens":[{"index":0,"typeName":"TEST","lexeme":"TEST","channel":0,
                      "range":{"start":{"line":1,"column":1},"end":{"line":1,"column":5}}}]}}}
                """, response.body(), false);
    }

    @Test
    void lexicalPreviewReportsInvalidSource() throws Exception {
        String context = CONTEXT.replace("\"sourceContent\":\"\"", "\"sourceContent\":\"@\"");
        var response = send("analyze/lexical", json("{\"requestId\":\"req\",\"context\":" + context + "}"));
        assertEquals(200, response.statusCode(), response.body());
        JSONAssert.assertEquals("""
                {"requestId":"req","status":"INVALID_SOURCE","reports":{
                  "diagnostics":{"documentId":"doc","sourceContent":"@",
                    "diagnostics":[{"id":"lexical-0","code":"LEXICAL_ERROR","severity":"error","phase":"lexical"}]}}}
                """, response.body(), false);
    }

    @Test
    void missingAndDuplicateMetadataAreRejected() throws Exception {
        assertBad(send("discover-libraries", library("lib", "data")));
        assertBad(send("discover-libraries", json(DISCOVERY), json(DISCOVERY), library("lib", "data")));
    }

    @Test
    void invalidJsonAndInvalidContentTypeAreRejected() throws Exception {
        assertBad(send("discover-libraries", json("{")));
        assertBad(send("discover-libraries", json("null")));
        assertBad(send("discover-libraries", json(DISCOVERY + "{}"), library("lib", "data")));
        assertBad(send("discover-libraries", new Field("request", null, "text/plain", DISCOVERY)));
    }

    @Test
    void invalidMetadataAndUnknownPropertiesAreRejected() throws Exception {
        assertBad(send("discover-libraries", json(DISCOVERY.replace("\"libraryRevision\":0",
                "\"libraryRevision\":-1")), library("lib", "data")));
        assertBad(send("discover-libraries", json(DISCOVERY.replace("\"requestId\":\"req\"",
                "\"requestId\":\"req\",\"unknown\":true")), library("lib", "data")));
        assertBad(send("run", json("{\"requestId\":\"req\",\"context\":" + CONTEXT
                + ",\"generationId\":\"gen\",\"cases\":[]}")));
    }

    @Test
    void missingExtraAndDuplicateFilesAreRejected() throws Exception {
        assertBad(send("discover-libraries", json(DISCOVERY)));
        assertBad(send("discover-libraries", json(DISCOVERY), library("lib", "data"),
                library("other", "data")));
        assertBad(send("discover-libraries", json(DISCOVERY), library("lib", "data"),
                library("lib", "again")));
    }

    @Test
    void duplicateLibraryIdentifiersAreRejected() throws Exception {
        String duplicate = """
                {"requestId":"req","libraryRevision":0,"libraries":[
                  {"libraryId":"lib","libraryName":"first.jar"},
                  {"libraryId":"lib","libraryName":"second.jar"}]}
                """;
        assertBad(send("discover-libraries", json(duplicate), library("lib", "data")));
    }

    @Test
    void emptyFilesAndUnexpectedFieldsAreRejected() throws Exception {
        assertBad(send("discover-libraries", json(DISCOVERY), library("lib", "")));
        assertBad(send("discover-libraries", json(DISCOVERY),
                new Field("library.lib", null, "application/octet-stream", "data")));
        assertBad(send("discover-libraries", json(DISCOVERY), library("lib", "data"),
                new Field("extra", null, "text/plain", "data")));
    }

    @Test
    void oversizedFileReturnsPayloadTooLarge() throws Exception {
        assertError(send("discover-libraries", json(DISCOVERY), library("lib", "x".repeat(9000))),
                413, "PAYLOAD_TOO_LARGE");
    }

    @Test
    void plainJsonIsNotAcceptedAsMultipart() throws Exception {
        var response = client.send(HttpRequest.newBuilder(
                        URI.create("http://127.0.0.1:" + port + "/api/compiler/discover-libraries"))
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(DISCOVERY)).build(),
                HttpResponse.BodyHandlers.ofString());
        assertError(response, 415, "UNSUPPORTED_MEDIA_TYPE");
    }
}
