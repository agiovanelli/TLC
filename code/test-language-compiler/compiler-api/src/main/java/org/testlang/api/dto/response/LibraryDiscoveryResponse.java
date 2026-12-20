package org.testlang.api.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.LanguageTypes;
import java.util.List;

public record LibraryDiscoveryResponse(String requestId, long libraryRevision,
        List<LibraryAnalysisResult> libraries, List<FunctionDescriptor> functions) {
    public enum LibraryResultStatus { READY, ERROR }
    public enum LibraryDiagnosticSeverity {
        @JsonProperty("error") ERROR, @JsonProperty("warning") WARNING
    }
    public record LibraryDiagnostic(String code, LibraryDiagnosticSeverity severity, String message,
            @JsonInclude(JsonInclude.Include.NON_NULL) String className) {}
    public record LibraryAnalysisResult(String libraryId, LibraryResultStatus status,
            List<LibraryDiagnostic> diagnostics) {}
    public record FunctionParameter(String name, String javaType, LanguageTypes.ValueType languageType,
            boolean nullable) {}
    public record FunctionDescriptor(String id, String libraryId, String className, String name,
            List<FunctionParameter> parameters, LanguageTypes.FunctionReturnType returnType,
            String javaReturnType, boolean returnNullable) {}
}
