import type { AnalysisReport } from "@/types/analysis"
import type { SourceDocument } from "@/types/document"
import type { GenerationReport } from "@/types/generation"
import type { ExecutionReportData } from "@/types/execution"
import type { CoverageReport } from "@/types/coverage"

// I report sono utilizzabili solo per la stessa versione del sorgente.
export function isReportForSource(report: AnalysisReport, source: AnalysisReport): boolean {
    return report.documentId === source.documentId && report.sourceContent === source.sourceContent
}

// L'identificativo della generazione distingue elaborazioni diverse dello stesso sorgente.
export function isExecutionCompatible(
    execution: ExecutionReportData,
    generation: GenerationReport | undefined,
): boolean {
    return (
        generation !== undefined &&
        isReportForSource(execution, generation) &&
        execution.generationId === generation.generationId
    )
}

export function isCoverageCompatible(
    coverage: CoverageReport,
    execution: ExecutionReportData,
): boolean {
    return (
        isReportForSource(coverage, execution) &&
        coverage.generationId === execution.generationId &&
        coverage.executionId === execution.executionId
    )
}

// La copertura è valida solo se l'intera catena di report è coerente.
export function isCoverageForExecution(
    coverage: CoverageReport,
    execution: ExecutionReportData,
    generation: GenerationReport,
): boolean {
    return isExecutionCompatible(execution, generation) && isCoverageCompatible(coverage, execution)
}

// I viewer ignorano i report relativi a versioni precedenti del documento.
export function getCurrentReport<T extends AnalysisReport>(
    report: T | undefined,
    document: SourceDocument | undefined,
): T | undefined {
    if (
        !report ||
        !document ||
        !isReportForSource(report, { documentId: document.id, sourceContent: document.content })
    ) {
        return undefined
    }

    return report
}
