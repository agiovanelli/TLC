package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;

public record CoverageReport(String documentId, String sourceContent,
        String generationId, String executionId, List<TestCoverageResult> tests) implements SourceReport {
    public enum CoverageKind { STATEMENT, BRANCH, DEF_USE }
    public record CoverageTarget(String id, String label, @JsonInclude(JsonInclude.Include.NON_NULL) String description,
            boolean covered, @JsonInclude(JsonInclude.Include.NON_NULL) String targetId, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record CoverageMetric(CoverageKind kind, List<CoverageTarget> targets) {}
    public record TestCoverageResult(String testId, String testName, List<CoverageMetric> metrics) {}
}
