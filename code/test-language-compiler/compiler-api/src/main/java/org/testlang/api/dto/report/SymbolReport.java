package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;

public record SymbolReport(String documentId, String sourceContent,
        List<SymbolDescriptor> symbols) implements SourceReport {
    public record SymbolDescriptor(String id, String name, LanguageTypes.InferredType type,
            SymbolKind kind, String scopeId, String scopeName, boolean mutable,
            @JsonInclude(JsonInclude.Include.ALWAYS) Boolean nullable, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange declaration) {}
    public enum SymbolKind {
        @JsonProperty("variable") VARIABLE,
        @JsonProperty("input") INPUT,
        @JsonProperty("loop-index") LOOP_INDEX
    }
}
