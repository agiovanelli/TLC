package org.testlang.api.library;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.jar.Attributes;
import java.util.jar.JarEntry;
import java.util.jar.JarFile;
import java.util.jar.Manifest;
import java.util.zip.CRC32;
import java.util.zip.ZipFile;

import static org.testlang.api.library.InvalidLibraryException.Code.*;

// Verifica gli archivi senza estrarli sul filesystem e senza caricare classi.
final class JarArchiveValidator {
    private final JarLimits limits;

    JarArchiveValidator(JarLimits limits) {
        this.limits = limits;
    }

    List<String> validate(Path path) throws InvalidLibraryException {
        // La verifica CRC riguarda l'integrità, non l'autenticità del software.
        try (JarFile jar = new JarFile(path.toFile(), false, ZipFile.OPEN_READ, Runtime.version())) {
            validateEntries(jar);
            validateManifest(jar.getManifest());

            Set<String> classes = new TreeSet<>();
            // Per i multi-release JAR considera la vista della JVM corrente.
            try (var entries = jar.versionedStream()) {
                entries.filter(entry -> !entry.isDirectory())
                        .map(JarEntry::getName)
                        .filter(this::isClassEntry)
                        .map(name -> name.substring(0, name.length() - 6).replace('/', '.'))
                        .forEach(classes::add);
            }
            return List.copyOf(classes);
        } catch (IOException | SecurityException exception) {
            throw new InvalidLibraryException(INVALID_ARCHIVE,
                    "The library is not a readable JAR archive.", exception);
        }
    }

    private void validateEntries(JarFile jar) throws IOException, InvalidLibraryException {
        Set<String> names = new HashSet<>();
        long expanded = 0;
        int count = 0;
        byte[] buffer = new byte[8192];

        var entries = jar.entries();
        while (entries.hasMoreElements()) {
            JarEntry entry = entries.nextElement();
            if (++count > limits.maxEntries()) {
                throw limit();
            }

            String name = entry.getName();
            if (!safeName(name) || !names.add(name)) {
                throw new InvalidLibraryException(INVALID_ARCHIVE,
                        "The archive contains an invalid or duplicate entry.");
            }
            if (name.equalsIgnoreCase("META-INF/INDEX.LIST")
                    || name.startsWith("BOOT-INF/") || name.startsWith("WEB-INF/")) {
                throw new InvalidLibraryException(UNSUPPORTED_ARCHIVE,
                        "The archive uses an unsupported class-loading layout.");
            }

            // Controlla sia le dimensioni dichiarate sia i byte effettivamente letti.
            if (entry.getSize() < 0 || entry.getSize() > limits.maxExpandedBytes() - expanded) {
                throw limit();
            }

            CRC32 crc = new CRC32();
            long size = 0;
            try (InputStream input = jar.getInputStream(entry)) {
                int read;
                while ((read = input.read(buffer)) != -1) {
                    if (read > limits.maxExpandedBytes() - expanded) {
                        throw limit();
                    }
                    expanded += read;
                    size += read;
                    crc.update(buffer, 0, read);
                }
            }

            if (size != entry.getSize() || crc.getValue() != entry.getCrc()) {
                throw new InvalidLibraryException(INVALID_ARCHIVE,
                        "An archive entry failed its integrity check.");
            }
        }
        if (count == 0) {
            throw new InvalidLibraryException(INVALID_ARCHIVE, "The archive is empty.");
        }
    }

    private void validateManifest(Manifest manifest) throws InvalidLibraryException {
        if (manifest == null) {
            return;
        }

        // Le dipendenze devono essere caricate esplicitamente tramite la richiesta.
        String classPath = manifest.getMainAttributes().getValue(Attributes.Name.CLASS_PATH);
        if (classPath != null && !classPath.isBlank()) {
            throw new InvalidLibraryException(UNSUPPORTED_ARCHIVE,
                    "Manifest Class-Path is not supported. Upload the dependencies separately.");
        }
    }

    private boolean safeName(String name) {
        if (name.isBlank() || name.startsWith("/") || name.contains("\\")
                || name.indexOf(0) >= 0 || name.contains(":")) {
            return false;
        }
        for (String segment : name.split("/")) {
            if (segment.equals(".") || segment.equals("..") || segment.isEmpty()) {
                return false;
            }
        }
        return true;
    }

    private boolean isClassEntry(String name) {
        return name.endsWith(".class") && !name.startsWith("META-INF/")
                && !name.equals("module-info.class")
                && !name.equals("package-info.class") && !name.endsWith("/package-info.class");
    }

    private InvalidLibraryException limit() {
        return new InvalidLibraryException(ARCHIVE_LIMIT_EXCEEDED,
                "The archive exceeds the configured validation limits.");
    }
}
