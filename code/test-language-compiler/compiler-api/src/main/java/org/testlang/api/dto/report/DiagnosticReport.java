package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;

public record DiagnosticReport(String documentId, String sourceContent,
        List<Diagnostic> diagnostics,
        @JsonInclude(JsonInclude.Include.NON_NULL) List<AnalysisPhaseResult> phases) implements SourceReport {
    public record Diagnostic(String id, String code, DiagnosticSeverity severity,
            DiagnosticPhase phase, String message, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record AnalysisPhaseResult(AnalysisPhase phase, AnalysisPhaseStatus status,
            @JsonInclude(JsonInclude.Include.NON_NULL) String message) {}
    public enum AnalysisPhaseStatus { COMPLETED, FAILED, NOT_EXECUTED }
    public enum DiagnosticSeverity {
        @JsonProperty("error") ERROR,
        @JsonProperty("warning") WARNING,
        @JsonProperty("info") INFO
    }
    public enum DiagnosticPhase {
        @JsonProperty("lexical") LEXICAL,
        @JsonProperty("syntactic") SYNTACTIC,
        @JsonProperty("semantic") SEMANTIC,
        @JsonProperty("control-flow") CONTROL_FLOW,
        @JsonProperty("data-flow") DATA_FLOW,
        @JsonProperty("test-analysis") TEST_ANALYSIS
    }
    public enum AnalysisPhase {
        @JsonProperty("lexical") LEXICAL,
        @JsonProperty("syntactic") SYNTACTIC,
        @JsonProperty("ast") AST,
        @JsonProperty("semantic") SEMANTIC,
        @JsonProperty("control-flow") CONTROL_FLOW,
        @JsonProperty("data-flow") DATA_FLOW,
        @JsonProperty("test-analysis") TEST_ANALYSIS
    }
}
