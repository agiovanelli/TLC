package org.testlang.api.dto.response;

public record AnalyzeResponse(String requestId, AnalysisStatus status, StaticAnalysisReports reports) {
    // TODO: abilitare PARTIAL solo dopo l'allineamento del validatore frontend.
    public enum AnalysisStatus { SUCCESS, INVALID_SOURCE, PARTIAL }
}
