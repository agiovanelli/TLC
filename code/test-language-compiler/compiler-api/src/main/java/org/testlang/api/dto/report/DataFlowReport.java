package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;
import tools.jackson.databind.JsonNode;

public record DataFlowReport(String documentId, String sourceContent,
        List<TestDataFlow> tests) implements SourceReport {
    public enum DataFlowOccurrenceKind { DEFINITION, USE }
    public enum NullabilityState { NON_NULL, NULL, MAYBE_NULL }
    public record DataFlowVariable(String symbolId, String name, String scopeName) {}
    public record DataFlowOccurrence(String id, String symbolId, DataFlowOccurrenceKind kind,
            String blockId, @JsonInclude(JsonInclude.Include.NON_NULL) String instructionId,
            String text, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record DefUseChain(String id, String symbolId, String definitionId, String useId) {}
    public record BlockFacts<T>(List<T> in, List<T> out) {}
    public record ConstantFact(String symbolId, @JsonInclude(JsonInclude.Include.ALWAYS) JsonNode value) {
        public ConstantFact { JsonScalar.validate(value); }
    }
    public record DomainFact(String symbolId, @JsonInclude(JsonInclude.Include.ALWAYS) Number minimum,
            @JsonInclude(JsonInclude.Include.ALWAYS) Number maximum) {}
    public record NullabilityFact(String symbolId, NullabilityState state) {}
    public record CallAssertionDependency(String callId, String callText,
            @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range, List<String> assertionIds, List<String> assertionTexts) {}
    // Un'analisi assente è diversa da un insieme di fatti calcolato e vuoto.
    public record ExtendedBlockAnalyses(
            @JsonInclude(JsonInclude.Include.NON_NULL) BlockFacts<String> definiteAssignment,
            @JsonInclude(JsonInclude.Include.NON_NULL) BlockFacts<String> liveVariables,
            @JsonInclude(JsonInclude.Include.NON_NULL) BlockFacts<ConstantFact> constants,
            @JsonInclude(JsonInclude.Include.NON_NULL) BlockFacts<DomainFact> domains,
            @JsonInclude(JsonInclude.Include.NON_NULL) BlockFacts<NullabilityFact> nullability,
            @JsonInclude(JsonInclude.Include.NON_NULL) List<CallAssertionDependency> callDependencies) {}
    public record DataFlowBlock(String blockId, String label,
            @JsonInclude(JsonInclude.Include.NON_NULL) ExtendedBlockAnalyses analyses, List<String> gen,
            List<String> kill, List<String> in, List<String> out,
            @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record TestDataFlow(String testId, String testName, List<DataFlowVariable> variables,
            List<DataFlowOccurrence> occurrences, List<DefUseChain> chains,
            List<DataFlowBlock> blocks) {}
}
