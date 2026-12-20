package org.testlang.api.library;

import org.testlang.api.dto.common.LibraryReference;
import org.testlang.api.multipart.UploadedLibrary;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.testlang.api.library.InvalidLibraryException.Code.*;

// Gestisce le risorse temporanee di una singola operazione del compilatore.
// Il chiamante deve aprire e chiudere il workspace con try-with-resources.
public final class LibraryWorkspace implements AutoCloseable {
    private final Path directory;
    private final JarLimits limits;
    private final JarArchiveValidator validator;
    private final List<PreparedLibrary> libraries = new ArrayList<>();
    private final List<LibraryClassLoader> loaders = new ArrayList<>();
    private final Set<String> libraryIds = new HashSet<>();
    private final Set<String> classNames = new HashSet<>();
    private boolean frozen;
    private boolean closed;

    private LibraryWorkspace(Path directory, JarLimits limits) {
        this.directory = directory;
        this.limits = limits;
        this.validator = new JarArchiveValidator(limits);
    }

    public static LibraryWorkspace open() throws IOException {
        return open(JarLimits.defaults());
    }

    static LibraryWorkspace open(JarLimits limits) throws IOException {
        return new LibraryWorkspace(Files.createTempDirectory("tlc-libraries-"), limits);
    }

    public PreparedLibrary stage(UploadedLibrary uploaded) throws IOException, InvalidLibraryException {
        try (InputStream input = uploaded.openStream()) {
            return stage(uploaded.reference(), input);
        }
    }

    // Il flusso fornito direttamente resta di proprietà del chiamante.
    public PreparedLibrary stage(LibraryReference reference, InputStream input)
            throws IOException, InvalidLibraryException {
        requireOpen();
        if (frozen) {
            throw new IllegalStateException("Libraries cannot be added after opening a class loader");
        }
        if (libraryIds.contains(reference.libraryId())) {
            throw new InvalidLibraryException(DUPLICATE_LIBRARY_ID,
                    "The library identifier is already registered.");
        }

        // Il nome originale è solo un metadato e non viene usato come percorso.
        Path path = Files.createTempFile(directory, "library-", ".jar");
        try {
            copyBounded(input, path);
            List<String> classes = validator.validate(path);

            if (classes.stream().anyMatch(classNames::contains)) {
                throw new InvalidLibraryException(DUPLICATE_CLASS,
                        "The library declares a class already supplied by another library.");
            }
            PreparedLibrary prepared = new PreparedLibrary(reference, path, classes);
            libraryIds.add(reference.libraryId());
            classNames.addAll(classes);
            libraries.add(prepared);
            return prepared;
        } catch (IOException | InvalidLibraryException | RuntimeException exception) {
            try {
                Files.deleteIfExists(path);
            } catch (IOException cleanup) {
                exception.addSuppressed(cleanup);
            }
            throw exception;
        }
    }

    private void copyBounded(InputStream input, Path path)
            throws IOException, InvalidLibraryException {
        byte[] buffer = new byte[8192];
        long size = 0;
        try (OutputStream output = Files.newOutputStream(path)) {
            int read;
            while ((read = input.read(buffer)) != -1) {
                if (read > limits.maxArchiveBytes() - size) {
                    throw new InvalidLibraryException(ARCHIVE_LIMIT_EXCEEDED,
                            "The archive exceeds the maximum upload size.");
                }
                output.write(buffer, 0, read);
                size += read;
            }
        }
        if (size == 0) {
            throw new InvalidLibraryException(INVALID_ARCHIVE, "The archive is empty.");
        }
    }

    public List<PreparedLibrary> libraries() {
        requireOpen();
        return List.copyOf(libraries);
    }

    // Ogni invocazione crea un caricatore nuovo, riutilizzabile per un solo contesto.
    public LibraryClassLoader openClassLoader() throws IOException {
        requireOpen();
        LibraryClassLoader loader = new LibraryClassLoader(libraries, loaders::remove);
        loaders.add(loader);
        frozen = true;
        return loader;
    }

    private void requireOpen() {
        if (closed) {
            throw new IllegalStateException("The library workspace is closed");
        }
    }

    @Override
    public void close() throws IOException {
        closed = true;
        IOException failure = null;

        // Chiude prima i class loader: su Windows i JAR aperti possono restare bloccati.
        for (LibraryClassLoader loader : List.copyOf(loaders)) {
            try {
                loader.close();
            } catch (IOException exception) {
                failure = accumulate(failure, exception);
            }
        }
        // Cancella anche eventuali file rimasti dopo un errore nella preparazione.
        if (Files.exists(directory)) {
            try (var files = Files.list(directory)) {
                for (Path path : files.toList()) {
                    try {
                        Files.deleteIfExists(path);
                    } catch (IOException exception) {
                        failure = accumulate(failure, exception);
                    }
                }
            } catch (IOException exception) {
                failure = accumulate(failure, exception);
            }
            try {
                Files.deleteIfExists(directory);
            } catch (IOException exception) {
                failure = accumulate(failure, exception);
            }
        }
        if (failure != null) {
            throw failure;
        }
        loaders.clear();
        libraries.clear();
        libraryIds.clear();
        classNames.clear();
    }

    private IOException accumulate(IOException current, IOException next) {
        if (current == null) {
            return next;
        }
        current.addSuppressed(next);
        return current;
    }
}
