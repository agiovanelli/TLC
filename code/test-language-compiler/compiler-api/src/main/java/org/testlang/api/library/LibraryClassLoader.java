package org.testlang.api.library;

import java.io.IOException;
import java.net.URL;
import java.net.URLClassLoader;
import java.util.List;
import java.util.function.Consumer;

// Caricatore indipendente dal classpath applicativo di Spring Boot.
public final class LibraryClassLoader implements AutoCloseable {
    private final URLClassLoader delegate;
    private final List<PreparedLibrary> libraries;
    private final Consumer<LibraryClassLoader> onClose;
    private boolean closed;

    LibraryClassLoader(List<PreparedLibrary> libraries, Consumer<LibraryClassLoader> onClose) throws IOException {
        this.onClose = onClose;
        this.libraries = List.copyOf(libraries);
        URL[] urls = new URL[libraries.size()];
        for (int i = 0; i < libraries.size(); i++) {
            urls[i] = libraries.get(i).path().toUri().toURL();
        }
        // Consente l'accesso alla piattaforma Java, non alle dipendenze del backend.
        delegate = new URLClassLoader(urls, ClassLoader.getPlatformClassLoader());
    }

    public Class<?> loadLibraryClass(PreparedLibrary library, String name)
            throws ClassNotFoundException, IOException {
        if (closed) {
            throw new IllegalStateException("The class loader is closed");
        }
        if (!libraries.contains(library) || !library.classNames().contains(name)) {
            throw new ClassNotFoundException("The class is not declared in the selected library");
        }

        // La scoperta non deve eseguire gli inizializzatori statici.
        Class<?> type = Class.forName(name, false, delegate);
        var source = type.getProtectionDomain().getCodeSource();
        if (type.getClassLoader() != delegate || source == null
                || !library.path().toUri().toURL().equals(source.getLocation())) {
            throw new ClassNotFoundException("The class was resolved from an unexpected library");
        }
        return type;
    }

    @Override
    public void close() throws IOException {
        if (!closed) {
            delegate.close();
            closed = true;
            onClose.accept(this);
        }
    }
}
