package org.testlang.api.service;

import org.springframework.stereotype.Service;
import org.testlang.api.dto.request.LibraryDiscoveryRequest;
import org.testlang.api.dto.response.LibraryDiscoveryResponse;
import org.testlang.api.dto.response.LibraryDiscoveryResponse.*;
import org.testlang.api.library.FunctionDescriptorFactory;
import org.testlang.api.library.FunctionRegistry;
import org.testlang.api.library.InvalidLibraryException;
import org.testlang.api.library.LibraryClassLoader;
import org.testlang.api.library.LibraryWorkspace;
import org.testlang.api.library.PreparedLibrary;
import org.testlang.api.multipart.CompilerMultipartRequest;

import java.io.IOException;
import java.lang.reflect.MalformedParametersException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// Coordina la scoperta per una singola richiesta, senza eseguire il software esterno.
@Service
public class LibraryDiscoveryService {

    private final FunctionDescriptorFactory descriptorFactory = new FunctionDescriptorFactory();

    public LibraryDiscoveryResponse discover(CompilerMultipartRequest<LibraryDiscoveryRequest> multipart)
            throws IOException {

        LibraryDiscoveryRequest request = multipart.request();
        Map<String, LibraryAnalysisResult> results = new LinkedHashMap<>();
        List<FunctionDescriptor> functions = new ArrayList<>();

        try (LibraryWorkspace workspace = LibraryWorkspace.open()) {
            // Prepara tutte le dipendenze prima di caricare una qualsiasi classe.
            for (var uploaded : multipart.libraries()) {
                String id = uploaded.reference().libraryId();
                try {
                    workspace.stage(uploaded);
                } catch (InvalidLibraryException exception) {
                    results.put(id, new LibraryAnalysisResult(id, LibraryResultStatus.ERROR,
                            List.of(error(exception.code().name(), exception.getMessage(), null))));
                }
            }

            try (LibraryClassLoader loader = workspace.openClassLoader()) {
                for (PreparedLibrary library : workspace.libraries()) {
                    String id = library.reference().libraryId();
                    List<FunctionDescriptor> discovered = new ArrayList<>();
                    List<LibraryDiagnostic> diagnostics = new ArrayList<>();

                    discoverLibrary(loader, library, discovered, diagnostics);

                    // Il contratto frontend non consente funzioni provenienti da librerie ERROR.
                    if (diagnostics.stream().anyMatch(d -> d.severity() == LibraryDiagnosticSeverity.ERROR)) {
                        results.put(id, new LibraryAnalysisResult(id, LibraryResultStatus.ERROR,
                                List.copyOf(diagnostics)));
                        continue;
                    }
                    if (discovered.isEmpty()) {
                        diagnostics.add(new LibraryDiagnostic("NO_COMPATIBLE_FUNCTIONS",
                                LibraryDiagnosticSeverity.WARNING,
                                "The library exposes no compatible TLC functions.", null));
                    }
                    discovered.sort(Comparator.comparing(FunctionDescriptor::className)
                            .thenComparing(FunctionDescriptor::name)
                            .thenComparing(FunctionDescriptor::id));
                    functions.addAll(discovered);
                    results.put(id, new LibraryAnalysisResult(id, LibraryResultStatus.READY,
                            List.copyOf(diagnostics)));
                }
            }
        }

        // L'ordine della risposta corrisponde a quello della richiesta, anche in caso di errori.
        List<LibraryAnalysisResult> ordered = request.libraries().stream()
                .map(reference -> results.get(reference.libraryId())).toList();
        FunctionRegistry registry = new FunctionRegistry(functions);
        return new LibraryDiscoveryResponse(request.requestId(), request.libraryRevision(),
                ordered, registry.functions());
    }

    private void discoverLibrary(LibraryClassLoader loader, PreparedLibrary library,
            List<FunctionDescriptor> functions, List<LibraryDiagnostic> diagnostics) throws IOException {

        for (String className : library.classNames()) {
            try {
                Class<?> type = loader.loadLibraryClass(library, className);

                // Esamina solo i metodi dichiarati nella classe, evitando duplicati per ereditarietà.
                if (!java.lang.reflect.Modifier.isPublic(type.getModifiers())) continue;
                for (var method : type.getDeclaredMethods()) {
                    descriptorFactory.describe(library.reference().libraryId(), method)
                            .ifPresent(functions::add);
                }
            } catch (NoClassDefFoundError exception) {
                diagnostics.add(error("MISSING_DEPENDENCY",
                        "A dependency required by the class could not be resolved.", className));
            } catch (UnsupportedClassVersionError exception) {
                diagnostics.add(error("UNSUPPORTED_CLASS_VERSION",
                        "The class requires an unsupported Java version.", className));
            } catch (ClassNotFoundException | LinkageError | SecurityException
                    | MalformedParametersException exception) {
                diagnostics.add(error("CLASS_DISCOVERY_FAILED",
                        "The class or one of its dependencies could not be inspected.", className));
            }
        }
    }

    private LibraryDiagnostic error(String code, String message, String className) {
        return new LibraryDiagnostic(code, LibraryDiagnosticSeverity.ERROR, message, className);
    }
}
