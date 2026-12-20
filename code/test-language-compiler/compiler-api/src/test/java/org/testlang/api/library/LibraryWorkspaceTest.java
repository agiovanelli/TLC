package org.testlang.api.library;

import org.junit.jupiter.api.Test;
import org.testlang.api.dto.common.LibraryReference;
import org.testlang.api.library.fixtures.CounterFixture;
import org.testlang.api.library.fixtures.DependentFixture;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.jar.Attributes;
import java.util.jar.JarEntry;
import java.util.jar.JarOutputStream;
import java.util.jar.Manifest;

import static org.junit.jupiter.api.Assertions.*;
import static org.testlang.api.library.InvalidLibraryException.Code.*;

class LibraryWorkspaceTest {
    private static final String COUNTER = CounterFixture.class.getName();
    private static final String DEPENDENT = DependentFixture.class.getName();
    private static final String INITIALIZED = "tlc.test.counter.initialized";

    private byte[] bytes(Class<?> type) throws IOException {
        try (var input = type.getResourceAsStream("/" + type.getName().replace('.', '/') + ".class")) {
            assertNotNull(input);
            return input.readAllBytes();
        }
    }

    private String entry(String binaryName) {
        return binaryName.replace('.', '/') + ".class";
    }

    private byte[] jar(Map<String, byte[]> entries, Manifest manifest) throws IOException {
        var output = new ByteArrayOutputStream();
        try (var jar = manifest == null ? new JarOutputStream(output) : new JarOutputStream(output, manifest)) {
            for (var item : entries.entrySet()) {
                jar.putNextEntry(new JarEntry(item.getKey()));
                jar.write(item.getValue());
                jar.closeEntry();
            }
        }
        return output.toByteArray();
    }

    private byte[] counterJar() throws IOException {
        return jar(Map.of(entry(COUNTER), bytes(CounterFixture.class)), null);
    }

    private PreparedLibrary stage(LibraryWorkspace workspace, String id, byte[] archive)
            throws IOException, InvalidLibraryException {
        return workspace.stage(new LibraryReference(id, id + ".jar"), new ByteArrayInputStream(archive));
    }

    @Test
    void validArchiveIsPreparedAndDeletedOnClose() throws Exception {
        Path path;
        Path directory;
        try (var workspace = LibraryWorkspace.open()) {
            var library = stage(workspace, "lib", counterJar());
            assertEquals(java.util.List.of(COUNTER), library.classNames());
            path = library.path();
            directory = path.getParent();
            assertTrue(Files.isRegularFile(path));
            assertEquals(1, workspace.libraries().size());
        }
        assertFalse(Files.exists(path));
        assertFalse(Files.exists(directory));
    }

    @Test
    void loadingAndReflectionDoNotInitializeTheClass() throws Exception {
        System.clearProperty(INITIALIZED);
        try (var workspace = LibraryWorkspace.open()) {
            var library = stage(workspace, "lib", counterJar());
            try (var loader = workspace.openClassLoader()) {
                var type = loader.loadLibraryClass(library, COUNTER);
                assertNotSame(CounterFixture.class, type);
                assertNotNull(type.getDeclaredMethod("increment"));
                assertNull(System.getProperty(INITIALIZED));
            }
        } finally {
            System.clearProperty(INITIALIZED);
        }
    }

    @Test
    void separateLoadersIsolateStaticStateAndCloseBeforeDeletion() throws Exception {
        Path path;
        System.clearProperty(INITIALIZED);
        try (var workspace = LibraryWorkspace.open()) {
            var library = stage(workspace, "lib", counterJar());
            path = library.path();
            var first = workspace.openClassLoader();
            var second = workspace.openClassLoader();
            var typeA = first.loadLibraryClass(library, COUNTER);
            var typeB = second.loadLibraryClass(library, COUNTER);
            assertNotSame(typeA, typeB);
            assertEquals(1, typeA.getMethod("increment").invoke(null));
            assertEquals(2, typeA.getMethod("increment").invoke(null));
            assertEquals(1, typeB.getMethod("increment").invoke(null));
            assertEquals("true", System.getProperty(INITIALIZED));
            // Il workspace si occupa anche dei loader non chiusi dal chiamante.
        } finally {
            System.clearProperty(INITIALIZED);
        }
        assertFalse(Files.exists(path));
    }

    @Test
    void dependenciesCanBeSuppliedInAnotherJar() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            var dependency = stage(workspace, "base", counterJar());
            var library = stage(workspace, "child",
                    jar(Map.of(entry(DEPENDENT), bytes(DependentFixture.class)), null));
            try (var loader = workspace.openClassLoader()) {
                var type = loader.loadLibraryClass(library, DEPENDENT);
                assertSame(loader.loadLibraryClass(dependency, COUNTER), type.getSuperclass());
            }
        }
    }

    @Test
    void missingDependenciesAreNotTakenFromBackendClasspath() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            var library = stage(workspace, "child",
                    jar(Map.of(entry(DEPENDENT), bytes(DependentFixture.class)), null));
            try (var loader = workspace.openClassLoader()) {
                assertThrows(NoClassDefFoundError.class, () -> loader.loadLibraryClass(library, DEPENDENT));
            }
        }
    }

    @Test
    void corruptArchiveDoesNotPreventStagingAnotherLibrary() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            var error = assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "bad", new byte[]{1, 2, 3}));
            assertEquals(INVALID_ARCHIVE, error.code());
            var good = stage(workspace, "good", counterJar());
            try (var files = Files.list(good.path().getParent())) {
                assertEquals(1L, files.count());
            }
        }
    }

    @Test
    void corruptedEntryCrcIsRejected() throws Exception {
        byte[] content = {11, 22, 33, 44};
        var crc = new java.util.zip.CRC32();
        crc.update(content);
        var output = new ByteArrayOutputStream();
        try (var jar = new JarOutputStream(output)) {
            var entry = new JarEntry("data.bin");
            entry.setMethod(JarEntry.STORED);
            entry.setSize(content.length);
            entry.setCrc(crc.getValue());
            jar.putNextEntry(entry);
            jar.write(content);
            jar.closeEntry();
        }
        byte[] archive = output.toByteArray();
        // L'entry STORED conserva i byte originali nell'archivio.
        int offset = -1;
        for (int i = 0; i <= archive.length - content.length; i++) {
            if (java.util.Arrays.equals(archive, i, i + content.length,
                    content, 0, content.length)) {
                offset = i;
                break;
            }
        }
        assertTrue(offset >= 0);
        archive[offset] ^= 1;
        try (var workspace = LibraryWorkspace.open()) {
            assertEquals(INVALID_ARCHIVE, assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "bad-crc", archive)).code());
        }
    }

    @Test
    void manifestClassPathIsRejected() throws Exception {
        var manifest = new Manifest();
        manifest.getMainAttributes().put(Attributes.Name.MANIFEST_VERSION, "1.0");
        manifest.getMainAttributes().put(Attributes.Name.CLASS_PATH, "dependency.jar");
        try (var workspace = LibraryWorkspace.open()) {
            var error = assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "lib", jar(Map.of(entry(COUNTER), bytes(CounterFixture.class)), manifest)));
            assertEquals(UNSUPPORTED_ARCHIVE, error.code());
        }
    }

    @Test
    void dangerousEntryPathsAreRejected() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            var error = assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "lib", jar(Map.of("../outside.txt", new byte[]{1}), null)));
            assertEquals(INVALID_ARCHIVE, error.code());
        }
    }

    @Test
    void userSuppliedNameIsNotUsedAsAFilePath() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            var library = workspace.stage(new LibraryReference("id", "../outside.jar"),
                    new ByteArrayInputStream(counterJar()));
            assertTrue(library.path().getFileName().toString().startsWith("library-"));
            assertEquals("../outside.jar", library.reference().libraryName());
        }
    }

    @Test
    void duplicateIdsAndClassesAreRejected() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            stage(workspace, "first", counterJar());
            assertEquals(DUPLICATE_LIBRARY_ID, assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "first", counterJar())).code());
            assertEquals(DUPLICATE_CLASS, assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "second", counterJar())).code());
            assertEquals(1, workspace.libraries().size());
        }
    }

    @Test
    void archiveExpansionAndEntryLimitsAreEnforced() throws Exception {
        var expanded = jar(Map.of("data.bin", new byte[2048]), null);
        try (var workspace = LibraryWorkspace.open(new JarLimits(4096, 1024, 10))) {
            assertEquals(ARCHIVE_LIMIT_EXCEEDED, assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "expanded", expanded)).code());
        }
        var many = jar(Map.of("a", new byte[]{1}, "b", new byte[]{2}), null);
        try (var workspace = LibraryWorkspace.open(new JarLimits(4096, 4096, 1))) {
            assertEquals(ARCHIVE_LIMIT_EXCEEDED, assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "many", many)).code());
        }
        try (var workspace = LibraryWorkspace.open(new JarLimits(10, 4096, 10))) {
            assertEquals(ARCHIVE_LIMIT_EXCEEDED, assertThrows(InvalidLibraryException.class,
                    () -> stage(workspace, "large", many)).code());
        }
    }

    @Test
    void multiReleaseJarUsesLogicalClassNames() throws Exception {
        var manifest = new Manifest();
        manifest.getMainAttributes().put(Attributes.Name.MANIFEST_VERSION, "1.0");
        manifest.getMainAttributes().put(Attributes.Name.MULTI_RELEASE, "true");
        byte[] binary = bytes(CounterFixture.class);
        try (var workspace = LibraryWorkspace.open()) {
            var library = stage(workspace, "mr", jar(Map.of(entry(COUNTER), binary,
                    "META-INF/versions/21/" + entry(COUNTER), binary), manifest));
            assertEquals(java.util.List.of(COUNTER), library.classNames());
            try (var loader = workspace.openClassLoader()) {
                assertEquals(COUNTER, loader.loadLibraryClass(library, COUNTER).getName());
            }
        }
    }

    @Test
    void resourceOnlyArchivesCanBeSuppliedAsDependencies() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            var library = stage(workspace, "resources", jar(Map.of("message.txt", new byte[]{1}), null));
            assertTrue(library.classNames().isEmpty());
        }
    }

    @Test
    void noNewLibrariesCanBeAddedAfterOpeningLoader() throws Exception {
        try (var workspace = LibraryWorkspace.open()) {
            try (var loader = workspace.openClassLoader()) {
                assertThrows(IllegalStateException.class, () -> stage(workspace, "late", counterJar()));
            }
        }
    }
}
