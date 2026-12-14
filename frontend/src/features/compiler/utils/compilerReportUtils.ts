import type { AnalysisReport, DocumentAnalysis } from "@/types/analysis"

import type { AnalysisStatus, CompilerSource, StaticAnalysisReports } from "@/types/compiler"

import type { GenerationReport } from "@/types/generation"

import type { ExecutionReport } from "@/types/execution"

import type { CoverageReport } from "@/types/coverage"

export function isReportForSource(report: AnalysisReport, source: CompilerSource): boolean {
    return report.documentId === source.documentId && report.sourceContent === source.sourceContent
}

export function areStaticReportsConsistent(reports: StaticAnalysisReports): boolean {
    const reference = reports.diagnostics

    return Object.values(reports).every(
        (report) =>
            report.documentId === reference.documentId &&
            report.sourceContent === reference.sourceContent,
    )
}

export function hasAnalysisErrors(reports: DocumentAnalysis | undefined): boolean {
    return (
        reports?.diagnostics?.diagnostics.some((diagnostic) => diagnostic.severity === "error") ??
        false
    )
}

export function isAnalysisSuccessful(
    status: AnalysisStatus | undefined,
    reports: DocumentAnalysis | undefined,
): boolean {
    return status === "SUCCESS" && reports?.diagnostics !== undefined && !hasAnalysisErrors(reports)
}

export function isGenerationCompatible(
    generation: GenerationReport,
    analysis: DocumentAnalysis | undefined,
): boolean {
    const testsReport = analysis?.tests

    if (!testsReport) {
        return false
    }

    if (
        generation.documentId !== testsReport.documentId ||
        generation.sourceContent !== testsReport.sourceContent
    ) {
        return false
    }

    const testIds = new Set(testsReport.tests.map((test) => test.testId))

    return generation.tests.every((test) => testIds.has(test.testId))
}

export function isExecutionCompatible(
    execution: ExecutionReport,
    generation: GenerationReport | undefined,
): boolean {
    if (!generation) {
        return false
    }

    return (
        execution.documentId === generation.documentId &&
        execution.sourceContent === generation.sourceContent &&
        execution.generationId === generation.generationId
    )
}

export function isCoverageCompatible(
    coverage: CoverageReport,
    execution: ExecutionReport,
): boolean {
    return (
        coverage.documentId === execution.documentId &&
        coverage.sourceContent === execution.sourceContent &&
        coverage.generationId === execution.generationId &&
        coverage.executionId === execution.executionId
    )
}

export function createLibraryIndependentAnalysis(analysis: DocumentAnalysis): DocumentAnalysis {
    const result: DocumentAnalysis = {}

    if (analysis.tokens) {
        result.tokens = analysis.tokens
    }

    if (analysis.ast) {
        result.ast = analysis.ast
    }

    return result
}
