package org.testlang.api.library;

import org.testlang.api.dto.response.LibraryDiscoveryResponse.FunctionDescriptor;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

// Registro immutabile: non conserva oggetti Method o riferimenti alle classi caricate.
public final class FunctionRegistry {
    private final List<FunctionDescriptor> functions;
    private final Map<String, FunctionDescriptor> byId;
    private final Map<String, List<FunctionDescriptor>> byName;

    public FunctionRegistry(List<FunctionDescriptor> functions) {
        this.functions = List.copyOf(functions);
        Map<String, FunctionDescriptor> ids = new LinkedHashMap<>();
        Map<String, List<FunctionDescriptor>> names = new LinkedHashMap<>();
        for (FunctionDescriptor function : this.functions) {
            if (ids.putIfAbsent(function.id(), function) != null) {
                throw new IllegalArgumentException("Duplicate function identifier");
            }
            names.computeIfAbsent(function.name(), ignored -> new ArrayList<>()).add(function);
        }
        names.replaceAll((name, candidates) -> List.copyOf(candidates));
        this.byId = Map.copyOf(ids);
        this.byName = Map.copyOf(names);
    }

    public List<FunctionDescriptor> functions() {
        return functions;
    }

    public Optional<FunctionDescriptor> findById(String id) {
        return Optional.ofNullable(byId.get(id));
    }

    // Non risolve gli overload: restituisce tutti i candidati per l'analisi semantica.
    public List<FunctionDescriptor> findByName(String name) {
        return byName.getOrDefault(name, List.of());
    }
}
