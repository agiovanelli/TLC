package org.testlang.api.library;

import org.testlang.api.dto.common.LibraryReference;

import java.nio.file.Path;
import java.util.List;

// Descrive un archivio preparato per la durata del workspace.
public record PreparedLibrary(LibraryReference reference, Path path, List<String> classNames) {
    public PreparedLibrary {
        classNames = List.copyOf(classNames);
    }
}
