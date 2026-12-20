package org.testlang.api.service;

import org.springframework.stereotype.Service;
import org.testlang.api.analysis.LexicalAnalyzer;
import org.testlang.api.dto.request.AnalyzeRequest;
import org.testlang.api.dto.report.DiagnosticReport;
import org.testlang.api.dto.report.DiagnosticReport.AnalysisPhase;
import org.testlang.api.dto.report.DiagnosticReport.AnalysisPhaseResult;
import org.testlang.api.dto.report.DiagnosticReport.AnalysisPhaseStatus;
import org.testlang.api.dto.response.AnalyzeResponse;
import org.testlang.api.dto.response.AnalyzeResponse.AnalysisStatus;
import org.testlang.api.dto.response.StaticAnalysisReports;
import org.testlang.api.multipart.CompilerMultipartRequest;

import java.util.ArrayList;
import java.util.List;

// Coordina le fasi di analisi. Per ora è disponibile soltanto l'anteprima lessicale.
@Service
public class AnalyzeService {
    private final LexicalAnalyzer lexicalAnalyzer;

    public AnalyzeService(LexicalAnalyzer lexicalAnalyzer) {
        this.lexicalAnalyzer = lexicalAnalyzer;
    }

    public AnalyzeResponse previewLexical(CompilerMultipartRequest<AnalyzeRequest> multipart) {
        AnalyzeRequest request = multipart.request();
        var source = request.context().source();

        // L'analisi lessicale non dipende dalle librerie e non carica codice esterno.
        var lexical = lexicalAnalyzer.analyze(source);
        List<AnalysisPhaseResult> phases = new ArrayList<>();
        phases.add(new AnalysisPhaseResult(AnalysisPhase.LEXICAL,
                lexical.hasErrors() ? AnalysisPhaseStatus.FAILED : AnalysisPhaseStatus.COMPLETED, null));

        String reason = lexical.hasErrors()
                ? "Not executed because lexical errors were detected."
                : "Not available in the lexical preview.";
        for (AnalysisPhase phase : AnalysisPhase.values()) {
            if (phase != AnalysisPhase.LEXICAL) {
                phases.add(new AnalysisPhaseResult(phase, AnalysisPhaseStatus.NOT_EXECUTED, reason));
            }
        }

        var diagnostics = new DiagnosticReport(source.documentId(), source.sourceContent(),
                lexical.diagnostics(), List.copyOf(phases));

        // TODO: collegare il parser e le analisi successive prima di dichiarare SUCCESS.
        var reports = new StaticAnalysisReports(diagnostics, lexical.tokenReport(),
                null, null, null, null, null);
        return new AnalyzeResponse(request.requestId(),
                lexical.hasErrors() ? AnalysisStatus.INVALID_SOURCE : AnalysisStatus.PARTIAL, reports);
    }
}
