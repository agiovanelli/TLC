package org.testlang.api.multipart;

import jakarta.servlet.http.Part;
import org.testlang.api.dto.common.LibraryReference;

import java.io.IOException;
import java.io.InputStream;

// Associa i metadati alla parte binaria senza copiare il file in memoria.
// La parte è valida soltanto durante la richiesta HTTP.
public record UploadedLibrary(LibraryReference reference, Part part) {
    public long size() {
        return part.getSize();
    }

    public InputStream openStream() throws IOException {
        return part.getInputStream();
    }
}
