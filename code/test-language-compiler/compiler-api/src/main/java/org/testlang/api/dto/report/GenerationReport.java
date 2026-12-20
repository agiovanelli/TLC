package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;

public record GenerationReport(String documentId, String sourceContent,
        String generationId, GenerationConfiguration configuration,
        List<TestGenerationResult> tests) implements SourceReport {
    public enum GenerationObjectiveKind { BOUNDARY, BRANCH, DEF_USE }
    public enum GenerationObjectiveStatus { TARGETED, UNRESOLVED, LIMIT_REACHED }
    public record GenerationObjective(String id, GenerationObjectiveKind kind, String description,
            GenerationObjectiveStatus status, @JsonInclude(JsonInclude.Include.NON_NULL) String reason,
            @JsonInclude(JsonInclude.Include.NON_NULL) String targetId, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record TestCaseInput(String inputId, String symbolId, String name, int value) {}
    public record GeneratedTestCase(String caseId, String caseName, List<TestCaseInput> inputs,
            List<String> objectiveIds) {}
    public record TestGenerationResult(String testId, String testName, List<GenerationObjective> objectives,
            List<GeneratedTestCase> cases, List<String> warnings) {}
}
