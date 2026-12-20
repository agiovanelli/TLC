package org.testlang.api.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.report.*;

// Conserva anche i report disponibili quando una fase successiva fallisce.
public record StaticAnalysisReports(DiagnosticReport diagnostics,
        @JsonInclude(JsonInclude.Include.NON_NULL) TokenReport tokens,
        @JsonInclude(JsonInclude.Include.NON_NULL) ASTReport ast,
        @JsonInclude(JsonInclude.Include.NON_NULL) SymbolReport symbols,
        @JsonInclude(JsonInclude.Include.NON_NULL) CFGReport cfg,
        @JsonProperty("data-flow") @JsonInclude(JsonInclude.Include.NON_NULL) DataFlowReport dataFlow,
        @JsonInclude(JsonInclude.Include.NON_NULL) TestDefinitionReport tests) {}
