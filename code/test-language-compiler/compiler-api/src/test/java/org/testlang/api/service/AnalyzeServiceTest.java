package org.testlang.api.service;

import org.junit.jupiter.api.Test;
import org.testlang.api.analysis.LexicalAnalyzer;
import org.testlang.api.dto.common.CompilerContext;
import org.testlang.api.dto.common.CompilerSource;
import org.testlang.api.dto.request.AnalyzeRequest;
import org.testlang.api.dto.report.DiagnosticReport.AnalysisPhase;
import org.testlang.api.dto.report.DiagnosticReport.AnalysisPhaseStatus;
import org.testlang.api.dto.response.AnalyzeResponse.AnalysisStatus;
import org.testlang.api.multipart.CompilerMultipartRequest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class AnalyzeServiceTest {
    private final AnalyzeService service = new AnalyzeService(new LexicalAnalyzer());

    private org.testlang.api.dto.response.AnalyzeResponse preview(String source) {
        var context = new CompilerContext(new CompilerSource("doc", "test.tlc", source), List.of(), 0L);
        return service.previewLexical(new CompilerMultipartRequest<>(new AnalyzeRequest("req", context), List.of()));
    }

    @Test
    void lexicallyValidButSyntacticallyUnverifiedSourceIsPartial() {
        // TEST da solo non forma un programma valido: il lexer non può verificarlo.
        var response = preview("TEST");
        assertEquals("req", response.requestId());
        assertEquals(AnalysisStatus.PARTIAL, response.status());
        assertEquals("TEST", response.reports().diagnostics().sourceContent());
        assertEquals("doc", response.reports().tokens().documentId());
        assertEquals(AnalysisPhaseStatus.COMPLETED, response.reports().diagnostics().phases().getFirst().status());
        var phases = response.reports().diagnostics().phases();
        assertEquals(List.of(AnalysisPhase.values()), phases.stream().map(p -> p.phase()).toList());
        assertTrue(phases.stream().skip(1).allMatch(p -> p.status() == AnalysisPhaseStatus.NOT_EXECUTED));
        assertNull(response.reports().ast());
        assertNull(response.reports().symbols());
        assertNull(response.reports().cfg());
        assertNull(response.reports().dataFlow());
        assertNull(response.reports().tests());
    }

    @Test
    void lexicalErrorMarksInvalidSourceAndSkipsAllLaterPhases() {
        var response = preview("TEST @ END");
        assertEquals(AnalysisStatus.INVALID_SOURCE, response.status());
        assertEquals(AnalysisPhaseStatus.FAILED, response.reports().diagnostics().phases().getFirst().status());
        assertTrue(response.reports().diagnostics().phases().stream().skip(1)
                .allMatch(p -> p.status() == AnalysisPhaseStatus.NOT_EXECUTED));
        assertFalse(response.reports().diagnostics().diagnostics().isEmpty());
        assertFalse(response.reports().tokens().tokens().isEmpty());
    }
}
