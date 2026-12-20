package org.testlang.api.multipart;

import java.util.List;

// Rappresenta una richiesta validata al confine HTTP.
public record CompilerMultipartRequest<T>(T request, List<UploadedLibrary> libraries) {
    public CompilerMultipartRequest {
        libraries = List.copyOf(libraries);
    }
}
