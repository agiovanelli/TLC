package org.testlang.api.service;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockPart;
import org.testlang.api.dto.common.LibraryReference;
import org.testlang.api.dto.common.LanguageTypes.FunctionReturnType;
import org.testlang.api.dto.common.LanguageTypes.ValueType;
import org.testlang.api.dto.request.LibraryDiscoveryRequest;
import org.testlang.api.dto.response.LibraryDiscoveryResponse;
import org.testlang.api.dto.response.LibraryDiscoveryResponse.*;
import org.testlang.api.library.FunctionRegistry;
import org.testlang.api.library.fixtures.CounterFixture;
import org.testlang.api.library.fixtures.DependentFixture;
import org.testlang.api.library.fixtures.DiscoveryFixture;
import org.testlang.api.multipart.CompilerMultipartRequest;
import org.testlang.api.multipart.UploadedLibrary;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.jar.JarEntry;
import java.util.jar.JarOutputStream;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

class LibraryDiscoveryServiceTest {
    private final LibraryDiscoveryService service = new LibraryDiscoveryService();

    private byte[] jar(Class<?>... classes) throws IOException {
        var result = new ByteArrayOutputStream();
        try (var jar = new JarOutputStream(result)) {
            for (Class<?> type : classes) {
                String entry = type.getName().replace('.', '/') + ".class";
                jar.putNextEntry(new JarEntry(entry));
                try (var input = type.getResourceAsStream("/" + entry)) {
                    assertNotNull(input);
                    input.transferTo(jar);
                }
                jar.closeEntry();
            }
            if (classes.length == 0) {
                jar.putNextEntry(new JarEntry("data.txt"));
                jar.write(1);
                jar.closeEntry();
            }
        }
        return result.toByteArray();
    }

    private UploadedLibrary upload(String id, byte[] bytes) {
        var reference = new LibraryReference(id, id + ".jar");
        return new UploadedLibrary(reference, new MockPart("library." + id, reference.libraryName(), bytes));
    }

    private LibraryDiscoveryResponse discover(UploadedLibrary... uploads) throws IOException {
        var request = new LibraryDiscoveryRequest("req", 7L,
                Arrays.stream(uploads).map(UploadedLibrary::reference).toList());
        return service.discover(new CompilerMultipartRequest<>(request, List.of(uploads)));
    }

    @Test
    void discoversOnlyCompatibleMethodsWithoutInitializingClasses() throws Exception {
        String property = "tlc.test.discovery.initialized";
        System.clearProperty(property);
        try {
            var response = discover(upload("lib", jar(DiscoveryFixture.class,
                    Class.forName(DiscoveryFixture.class.getName() + "$Hidden", false,
                            DiscoveryFixture.class.getClassLoader()))));
            assertEquals("req", response.requestId());
            assertEquals(7L, response.libraryRevision());
            assertEquals(LibraryResultStatus.READY, response.libraries().getFirst().status());
            assertTrue(response.libraries().getFirst().diagnostics().isEmpty());
            assertEquals(7, response.functions().size());
            assertEquals(Set.of("sum", "decimal", "valid", "text", "reset", "increment"),
                    response.functions().stream().map(FunctionDescriptor::name).collect(Collectors.toSet()));
            assertNull(System.getProperty(property));
        } finally {
            System.clearProperty(property);
        }
    }

    @Test
    void mapsPrimitiveAndReferenceTypesAndNullability() throws Exception {
        var response = discover(upload("lib", jar(DiscoveryFixture.class)));
        var registry = new FunctionRegistry(response.functions());
        var sum = registry.findByName("sum");
        var primitive = sum.stream().filter(f -> f.javaReturnType().equals("int")).findFirst().orElseThrow();
        var boxed = sum.stream().filter(f -> f.javaReturnType().equals("java.lang.Integer")).findFirst().orElseThrow();

        assertEquals(FunctionReturnType.INTEGER, primitive.returnType());
        assertFalse(primitive.returnNullable());
        assertTrue(boxed.returnNullable());
        assertEquals(ValueType.INTEGER, primitive.parameters().getFirst().languageType());
        assertFalse(primitive.parameters().getFirst().nullable());
        assertTrue(boxed.parameters().getFirst().nullable());
        assertEquals("java.lang.Integer", boxed.parameters().getFirst().javaType());
        assertFalse(primitive.parameters().getFirst().name().isBlank());

        var decimal = registry.findByName("decimal").getFirst();
        assertEquals(FunctionReturnType.DECIMAL, decimal.returnType());
        assertTrue(decimal.returnNullable());
        assertEquals(ValueType.DECIMAL, decimal.parameters().getFirst().languageType());
        assertFalse(decimal.parameters().getFirst().nullable());

        var valid = registry.findByName("valid").getFirst();
        assertEquals(FunctionReturnType.BOOLEAN, valid.returnType());
        assertFalse(valid.returnNullable());
        assertTrue(valid.parameters().getFirst().nullable());
        var text = registry.findByName("text").getFirst();
        assertEquals(FunctionReturnType.STRING, text.returnType());
        assertTrue(text.returnNullable());
        assertTrue(text.parameters().getFirst().nullable());

        var reset = registry.findByName("reset").getFirst();
        assertEquals(FunctionReturnType.VOID, reset.returnType());
        assertFalse(reset.returnNullable());
        assertTrue(reset.parameters().isEmpty());
    }

    @Test
    void identifiersAreStableAndOverloadsRemainDistinct() throws Exception {
        byte[] archive = jar(DiscoveryFixture.class);
        var first = discover(upload("lib", archive));
        var again = discover(upload("lib", archive));
        assertEquals(first.functions(), again.functions());
        var registry = new FunctionRegistry(first.functions());
        var candidates = registry.findByName("sum");
        assertEquals(2, candidates.size());
        assertNotEquals(candidates.get(0).id(), candidates.get(1).id());
        assertEquals(candidates.getFirst(), registry.findById(candidates.getFirst().id()).orElseThrow());

        var other = discover(upload("other", archive));
        assertTrue(first.functions().stream().noneMatch(f ->
                other.functions().stream().anyMatch(g -> f.id().equals(g.id()))));
    }

    @Test
    void sameFunctionNameAcrossLibrariesIsNotResolvedPrematurely() throws Exception {
        var response = discover(upload("a", jar(DiscoveryFixture.class)),
                upload("b", jar(CounterFixture.class)));
        var registry = new FunctionRegistry(response.functions());
        assertEquals(2, registry.findByName("increment").size());
        assertEquals(Set.of("a", "b"), registry.findByName("increment").stream()
                .map(FunctionDescriptor::libraryId).collect(Collectors.toSet()));
    }

    @Test
    void invalidArchiveProducesErrorButPreservesOtherLibraries() throws Exception {
        var response = discover(upload("bad", new byte[]{1, 2, 3}),
                upload("good", jar(CounterFixture.class)));
        assertEquals(List.of("bad", "good"), response.libraries().stream()
                .map(LibraryAnalysisResult::libraryId).toList());
        assertEquals(LibraryResultStatus.ERROR, response.libraries().getFirst().status());
        var diagnostic = response.libraries().getFirst().diagnostics().getFirst();
        assertEquals("INVALID_ARCHIVE", diagnostic.code());
        assertEquals(LibraryDiagnosticSeverity.ERROR, diagnostic.severity());
        assertEquals(LibraryResultStatus.READY, response.libraries().getLast().status());
        assertEquals(1, response.functions().size());
        assertEquals("good", response.functions().getFirst().libraryId());
    }

    @Test
    void classLoadingErrorExcludesAllFunctionsOfTheAffectedLibrary() throws Exception {
        var response = discover(upload("mixed", jar(DiscoveryFixture.class, DependentFixture.class)));
        assertEquals(LibraryResultStatus.ERROR, response.libraries().getFirst().status());
        assertEquals("MISSING_DEPENDENCY", response.libraries().getFirst().diagnostics().getFirst().code());
        assertEquals(DependentFixture.class.getName(),
                response.libraries().getFirst().diagnostics().getFirst().className());
        assertTrue(response.functions().isEmpty());
    }

    @Test
    void dependenciesAreStagedBeforeDiscoveryAndInheritedMethodsAreNotDuplicated() throws Exception {
        var response = discover(upload("child", jar(DependentFixture.class)),
                upload("parent", jar(CounterFixture.class)));
        assertEquals(LibraryResultStatus.READY, response.libraries().getFirst().status());
        assertEquals(LibraryDiagnosticSeverity.WARNING,
                response.libraries().getFirst().diagnostics().getFirst().severity());
        assertEquals(LibraryResultStatus.READY, response.libraries().getLast().status());
        assertEquals(1, response.functions().size());
        assertEquals("parent", response.functions().getFirst().libraryId());
    }

    @Test
    void resourceLibraryIsReadyWithWarningAndNoFunctions() throws Exception {
        var response = discover(upload("resources", jar()));
        var result = response.libraries().getFirst();
        assertEquals(LibraryResultStatus.READY, result.status());
        assertEquals("NO_COMPATIBLE_FUNCTIONS", result.diagnostics().getFirst().code());
        assertEquals(LibraryDiagnosticSeverity.WARNING, result.diagnostics().getFirst().severity());
        assertTrue(response.functions().isEmpty());
    }

    @Test
    void emptyDiscoveryReturnsEmptyLists() throws Exception {
        var response = discover();
        assertTrue(response.libraries().isEmpty());
        assertTrue(response.functions().isEmpty());
    }
}
