package org.testlang.api.dto;

import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.testlang.api.dto.common.*;
import org.testlang.api.dto.report.*;
import org.testlang.api.dto.request.*;
import org.testlang.api.dto.response.*;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.NullNode;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class CompilerContractsTest {

    @Autowired
    private JsonMapper mapper;

    @Autowired
    private Validator validator;

    private void assertJson(String expected, Object value) {
        assertEquals(mapper.readTree(expected), mapper.readTree(mapper.writeValueAsString(value)));
    }

    private CompilerContext context() {
        return new CompilerContext(new CompilerSource("doc", "test.tlc", ""),
                List.of(new LibraryReference("lib", "math.jar")), 2L);
    }

    // Le richieste JSON contengono i metadati, non i file binari.
    @Test
    void analyzeRequestMatchesFrontendContract() {
        String json = """
                {"requestId":"req","context":{
                    "source":{"documentId":"doc","documentName":"test.tlc","sourceContent":""},
                    "libraries":[{"libraryId":"lib","libraryName":"math.jar"}],
                    "libraryRevision":2}}
                """;
        AnalyzeRequest request = new AnalyzeRequest("req", context());
        assertJson(json, request);
        assertEquals(request, mapper.readValue(json, AnalyzeRequest.class));
        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void generationAndExecutionRequestsAreValidated() {
        var config = new GenerationConfiguration(GenerationConfiguration.Strategy.COMBINED, 10);
        var generate = new GenerateRequest("req", context(), config);
        var run = new RunRequest("req", context(), "gen", List.of(new ExecutionCaseReference("t", "c")));
        assertEquals(generate, mapper.readValue(mapper.writeValueAsString(generate), GenerateRequest.class));
        assertEquals(run, mapper.readValue(mapper.writeValueAsString(run), RunRequest.class));
        assertTrue(validator.validate(generate).isEmpty());
        assertTrue(validator.validate(run).isEmpty());
        assertFalse(validator.validate(new GenerateRequest("req", context(),
                new GenerationConfiguration(null, 0))).isEmpty());
        assertFalse(validator.validate(new RunRequest("req", context(), "gen", List.of())).isEmpty());
    }

    @Test
    void invalidNestedContextIsRejected() {
        var invalid = new CompilerContext(new CompilerSource("", "test.tlc", null),
                List.of(new LibraryReference("", "math.jar")), -1L);
        var violations = validator.validate(new AnalyzeRequest("req", invalid));
        assertEquals(4, violations.size());
    }

    @Test
    void discoveryRequestAndResponseMatchContract() {
        var request = new LibraryDiscoveryRequest("req", 2L, context().libraries());
        assertJson("""
                {"requestId":"req","libraryRevision":2,
                "libraries":[{"libraryId":"lib","libraryName":"math.jar"}]}
                """, request);
        assertTrue(validator.validate(request).isEmpty());
        var diagnostic = new LibraryDiscoveryResponse.LibraryDiagnostic("WARN",
                LibraryDiscoveryResponse.LibraryDiagnosticSeverity.WARNING, "warning", null);
        var library = new LibraryDiscoveryResponse.LibraryAnalysisResult("lib",
                LibraryDiscoveryResponse.LibraryResultStatus.READY, List.of(diagnostic));
        var function = new LibraryDiscoveryResponse.FunctionDescriptor("f", "lib", "Math", "inc",
                List.of(new LibraryDiscoveryResponse.FunctionParameter("x", "int",
                        LanguageTypes.ValueType.INTEGER, false)),
                LanguageTypes.FunctionReturnType.INTEGER, "int", false);
        assertJson("""
                {"requestId":"req","libraryRevision":2,
                 "libraries":[{"libraryId":"lib","status":"READY",
                    "diagnostics":[{"code":"WARN","severity":"warning","message":"warning"}]}],
                 "functions":[{"id":"f","libraryId":"lib","className":"Math","name":"inc",
                    "parameters":[{"name":"x","javaType":"int","languageType":"INTEGER","nullable":false}],
                    "returnType":"INTEGER","javaReturnType":"int","returnNullable":false}]}
                """, new LibraryDiscoveryResponse("req", 2, List.of(library), List.of(function)));
    }

    @Test
    void staticReportsKeepAvailableResultsAndOmitUnavailableOnes() {
        var diagnostic = new DiagnosticReport.Diagnostic("d", "LEX", DiagnosticReport.DiagnosticSeverity.ERROR,
                DiagnosticReport.DiagnosticPhase.LEXICAL, "invalid", null);
        var phases = List.of(new DiagnosticReport.AnalysisPhaseResult(DiagnosticReport.AnalysisPhase.LEXICAL,
                DiagnosticReport.AnalysisPhaseStatus.FAILED, null));
        var reports = new StaticAnalysisReports(new DiagnosticReport("doc", "", List.of(diagnostic), phases),
                null, new ASTReport("doc", "", null), null, null, new DataFlowReport("doc", "", List.of()), null);
        assertJson("""
                {"requestId":"req","status":"INVALID_SOURCE","reports":{
                  "diagnostics":{"documentId":"doc","sourceContent":"","diagnostics":[
                    {"id":"d","code":"LEX","severity":"error","phase":"lexical","message":"invalid"}],
                    "phases":[{"phase":"lexical","status":"FAILED"}]},
                  "ast":{"documentId":"doc","sourceContent":"","root":null},
                  "data-flow":{"documentId":"doc","sourceContent":"","tests":[]}}}
                """, new AnalyzeResponse("req", AnalyzeResponse.AnalysisStatus.INVALID_SOURCE, reports));
    }

    @Test
    void allStaticReportKeysArePreserved() {
        var reports = new StaticAnalysisReports(new DiagnosticReport("doc", "", List.of(), null),
                new TokenReport("doc", "", List.of()), new ASTReport("doc", "", null),
                new SymbolReport("doc", "", List.of()), new CFGReport("doc", "", List.of()),
                new DataFlowReport("doc", "", List.of()), new TestDefinitionReport("doc", "", List.of()));
        var json = mapper.readTree(mapper.writeValueAsString(reports));
        for (String key : List.of("diagnostics", "tokens", "ast", "symbols", "cfg", "data-flow", "tests")) {
            assertTrue(json.has(key), key);
        }
        assertFalse(json.has("dataFlow"));
    }

    @Test
    void optionalAstValueIsDifferentFromExplicitNull() {
        var missing = new ASTReport.ASTNode("n", "NODE", "node", null, null, null, List.of());
        var explicit = new ASTReport.ASTNode("n", "NODE", "node", NullNode.getInstance(), null, null, List.of());
        assertJson("""
                {"id":"n","kind":"NODE","label":"node","children":[]}
                """, missing);
        assertJson("""
                {"id":"n","kind":"NODE","label":"node","value":null,"children":[]}
                """, explicit);
        assertThrows(IllegalArgumentException.class, () -> new ASTReport.ASTNode("n", "NODE", "node",
                mapper.readTree("[]"), null, null, List.of()));
    }

    @Test
    void mandatoryNullableFactsAreSerialized() {
        var symbol = new SymbolReport.SymbolDescriptor("s","x", LanguageTypes.InferredType.UNKNOWN,
                SymbolReport.SymbolKind.LOOP_INDEX,"scope","test",true,null,null);
        assertJson("""
                {"id":"s","name":"x","type":"UNKNOWN","kind":"loop-index","scopeId":"scope",
                "scopeName":"test","mutable":true,"nullable":null}
                """, symbol);
        assertJson("""
                {"symbolId":"s","minimum":null,"maximum":10}
                """, new DataFlowReport.DomainFact("s", null, 10));
        assertJson("""
                {"symbolId":"s","value":null}
                """, new DataFlowReport.ConstantFact("s", null));
    }

    @Test
    void generationReportMatchesContract() {
        var configuration = new GenerationConfiguration(GenerationConfiguration.Strategy.BOUNDARY, 3);
        var report = new GenerationReport("doc", "", "g", configuration, List.of());
        assertJson("""
                {"requestId":"req","report":{"documentId":"doc","sourceContent":"","generationId":"g",
                "configuration":{"strategy":"BOUNDARY","maxCasesPerTest":3},"tests":[]}}
                """, new GenerateResponse("req", report));
    }

    @Test
    void executionReportContainsRuntimeOutcomesOnly() {
        var assertion = new ExecutionReportData.AssertionResult("a","assert",
                ExecutionReportData.AssertionKind.ASNULL, ExecutionReportData.AssertionStatus.PASS,
                null, NullNode.getInstance(), null, null);
        var result = new ExecutionReportData.CaseExecutionResult("t","c",
                ExecutionReportData.ExecutedCaseStatus.PASS, 1, List.of(assertion), null);
        var execution = new ExecutionReportData("doc", "", "e", "g", 1, List.of(result));
        assertJson("""
                {"requestId":"req","execution":{"documentId":"doc","sourceContent":"",
                  "executionId":"e","generationId":"g","durationMs":1,"results":[
                    {"testId":"t","caseId":"c","status":"PASS","durationMs":1,"assertions":[
                      {"id":"a","assertionId":"assert","kind":"ASNULL","status":"PASS","expected":null,"actual":null}]}]}}
                """, new RunResponse("req", execution, null));
        var coverage = new CoverageReport("doc", "", "g", "e", List.of());
        var json = mapper.readTree(mapper.writeValueAsString(new RunResponse("req", execution, coverage)));
        assertTrue(json.has("coverage"));
        assertFalse(json.get("execution").has("requestedCases"));
    }
}
