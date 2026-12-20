package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;
import tools.jackson.databind.JsonNode;

public record ExecutionReportData(String documentId, String sourceContent,
        String executionId, String generationId, long durationMs,
        List<CaseExecutionResult> results) implements SourceReport {
    // Gli stati di presentazione del frontend non sono esiti di esecuzione.
    public enum ExecutedCaseStatus { PASS, FAIL, ERROR, NO_ASSERTIONS }
    public enum AssertionKind { AS, ASTRUE, ASFALSE, ASNULL }
    public enum AssertionStatus { PASS, FAIL }
    public record AssertionResult(String id, String assertionId, AssertionKind kind,
            AssertionStatus status, @JsonInclude(JsonInclude.Include.ALWAYS) JsonNode expected, @JsonInclude(JsonInclude.Include.ALWAYS) JsonNode actual,
            @JsonInclude(JsonInclude.Include.NON_NULL) String message, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {
        public AssertionResult {
            JsonScalar.validate(expected);
            JsonScalar.validate(actual);
        }
    }
    public record ExecutionError(String code, String message, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record CaseExecutionResult(String testId, String caseId, ExecutedCaseStatus status,
            long durationMs, List<AssertionResult> assertions, @JsonInclude(JsonInclude.Include.NON_NULL) ExecutionError error) {}
}
