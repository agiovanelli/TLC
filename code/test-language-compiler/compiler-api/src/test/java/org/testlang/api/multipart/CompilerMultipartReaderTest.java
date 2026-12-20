package org.testlang.api.multipart;

import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockPart;
import tools.jackson.databind.json.JsonMapper;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CompilerMultipartReaderTest {

    @Test
    void matchesFilesByIdentifierAndPreservesDeclaredOrder() throws Exception {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var reader = new CompilerMultipartReader(JsonMapper.builder().build(), factory.getValidator());
            String json = """
                    {"requestId":"req","libraryRevision":0,"libraries":[
                      {"libraryId":"a","libraryName":"a.jar"},
                      {"libraryId":"b","libraryName":"b.jar"}]}
                    """;

            var metadata = new MockPart("request", "request.json", json.getBytes(StandardCharsets.UTF_8));
            metadata.getHeaders().setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            byte[] binary = {0, 1, (byte) 255};
            var first = new MockPart("library.a", "a.jar", binary);
            var second = new MockPart("library.b", "b.jar", new byte[]{2});

            var result = reader.readDiscovery(List.of(second, metadata, first));
            assertEquals("req", result.request().requestId());
            assertEquals(List.of("a", "b"),
                    result.libraries().stream().map(library -> library.reference().libraryId()).toList());
            assertEquals(3L, result.libraries().getFirst().size());

            try (var stream = result.libraries().getFirst().openStream()) {
                assertArrayEquals(binary, stream.readAllBytes());
            }
        }
    }
}
