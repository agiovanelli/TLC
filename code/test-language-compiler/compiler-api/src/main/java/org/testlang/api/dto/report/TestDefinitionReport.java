package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;

public record TestDefinitionReport(String documentId, String sourceContent,
        List<TestDefinition> tests) implements SourceReport {
    public enum InputType { INTEGER }
    public record IntegerInputDomain(int minimum, int maximum) {}
    public record TestInput(String id, String symbolId, String name, InputType type,
            IntegerInputDomain domain, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record TestDefinition(String testId, String testName, List<TestInput> inputs,
            int instructionCount, int assertionCount, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
}
