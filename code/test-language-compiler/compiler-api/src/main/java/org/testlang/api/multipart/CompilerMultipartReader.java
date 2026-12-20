package org.testlang.api.multipart;

import jakarta.servlet.http.Part;
import jakarta.validation.Validator;
import org.springframework.http.InvalidMediaTypeException;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.testlang.api.dto.common.LibraryReference;
import org.testlang.api.dto.request.AnalyzeRequest;
import org.testlang.api.dto.request.GenerateRequest;
import org.testlang.api.dto.request.LibraryDiscoveryRequest;
import org.testlang.api.dto.request.RunRequest;
import org.testlang.api.exception.InvalidMultipartRequestException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;

// Centralizza la lettura delle richieste multipart delle quattro operazioni.
@Component
public class CompilerMultipartReader {

    private static final String REQUEST_PART = "request";
    private static final String LIBRARY_PREFIX = "library.";

    private final JsonMapper mapper;
    private final Validator validator;

    public CompilerMultipartReader(JsonMapper mapper, Validator validator) {
        this.mapper = mapper;
        this.validator = validator;
    }

    public CompilerMultipartRequest<LibraryDiscoveryRequest> readDiscovery(
            Collection<Part> parts) throws IOException {
        return read(parts, LibraryDiscoveryRequest.class, LibraryDiscoveryRequest::libraries);
    }

    public CompilerMultipartRequest<AnalyzeRequest> readAnalyze(
            Collection<Part> parts) throws IOException {
        return read(parts, AnalyzeRequest.class, request -> request.context().libraries());
    }

    public CompilerMultipartRequest<GenerateRequest> readGenerate(
            Collection<Part> parts) throws IOException {
        return read(parts, GenerateRequest.class, request -> request.context().libraries());
    }

    public CompilerMultipartRequest<RunRequest> readRun(
            Collection<Part> parts) throws IOException {
        return read(parts, RunRequest.class, request -> request.context().libraries());
    }

    private <T> CompilerMultipartRequest<T> read(Collection<Part> parts, Class<T> type,
            Function<T, List<LibraryReference>> libraryExtractor) throws IOException {

        Map<String, Part> indexed = indexParts(parts);
        Part metadata = indexed.remove(REQUEST_PART);

        if (metadata == null) {
            throw invalid("The request JSON part is missing.");
        }

        T request = readJson(metadata, type);
        if (request == null || !validator.validate(request).isEmpty()) {
            throw invalid("The request metadata is invalid.");
        }

        List<UploadedLibrary> libraries = matchLibraries(libraryExtractor.apply(request), indexed);
        return new CompilerMultipartRequest<>(request, libraries);
    }

    private Map<String, Part> indexParts(Collection<Part> parts) {
        Map<String, Part> indexed = new HashMap<>();

        for (Part part : parts) {
            String name = part.getName();
            if (name == null || (!REQUEST_PART.equals(name) && !name.startsWith(LIBRARY_PREFIX))) {
                throw invalid("An unexpected multipart field was supplied.");
            }
            if (indexed.putIfAbsent(name, part) != null) {
                throw invalid("A multipart field was supplied more than once.");
            }
        }

        return indexed;
    }

    private <T> T readJson(Part part, Class<T> type) throws IOException {
        String contentType = part.getContentType();
        if (contentType == null || part.getSize() == 0) {
            throw invalid("The request part must contain JSON.");
        }

        try {
            MediaType mediaType = MediaType.parseMediaType(contentType);
            if (!"application".equalsIgnoreCase(mediaType.getType())
                    || !"json".equalsIgnoreCase(mediaType.getSubtype())) {
                throw invalid("The request part must have content type application/json.");
            }
        } catch (InvalidMediaTypeException exception) {
            throw invalid("The request part has an invalid content type.");
        }

        try (InputStream input = part.getInputStream()) {
            // Evita che proprietà estranee o documenti JSON concatenati passino inosservati.
            return mapper.readerFor(type)
                    .with(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                    .with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS)
                    .readValue(input);
        } catch (JacksonException exception) {
            throw invalid("The request JSON is invalid.");
        }
    }

    private List<UploadedLibrary> matchLibraries(List<LibraryReference> references,
            Map<String, Part> remaining) {

        Set<String> seen = new HashSet<>();
        List<UploadedLibrary> libraries = new ArrayList<>();

        // L'ordine delle librerie è quello dichiarato nel JSON, non quello delle parti HTTP.
        for (LibraryReference reference : references) {
            if (!seen.add(reference.libraryId())) {
                throw invalid("Library identifiers must be unique.");
            }

            Part part = remaining.remove(LIBRARY_PREFIX + reference.libraryId());
            if (part == null) {
                throw invalid("A declared library file is missing.");
            }
            if (part.getSubmittedFileName() == null || part.getSubmittedFileName().isBlank()
                    || part.getSize() == 0) {
                throw invalid("Each library must be supplied as a non-empty file.");
            }

            // TODO: verificare il contenuto JAR nel servizio dedicato, prima di caricare classi.
            libraries.add(new UploadedLibrary(reference, part));
        }

        if (!remaining.isEmpty()) {
            throw invalid("A library file has no corresponding metadata.");
        }

        return libraries;
    }

    private InvalidMultipartRequestException invalid(String message) {
        return new InvalidMultipartRequestException(message);
    }
}
