import type { DocumentAnalysis } from "@/types/analysis"

import type { AnalysisStatus, StaticAnalysisReports } from "@/types/compiler"

import type { GenerationReport } from "@/types/generation"

import type { ExecutionReportData, ExecutionCaseReference } from "@/types/execution"

import { isReportForSource } from "@/lib/analysisUtils"
import { getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"

// Tutte le analisi statiche devono riferirsi allo stesso sorgente.
export function areStaticReportsConsistent(reports: StaticAnalysisReports): boolean {
    const reference = reports.diagnostics

    return Object.values(reports).every((report) => isReportForSource(report, reference))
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

    if (!isReportForSource(generation, testsReport)) {
        return false
    }

    const testIds = new Set(testsReport.tests.map((test) => test.testId))

    return generation.tests.every((test) => testIds.has(test.testId))
}

// Controllo condiviso tra validazione della risposta e salvataggio nello store.
// Sono ammessi risultati parziali, ma non casi estranei alla richiesta o duplicati.
export function validateExecutionCaseReferences(
    generation: GenerationReport,
    requestedCases: readonly ExecutionCaseReference[],
    execution: ExecutionReportData,
): boolean {
    const generatedCaseKeys = new Set(
        generation.tests.flatMap((test) =>
            test.cases.map((testCase) => getGeneratedCaseKey(test.testId, testCase.caseId)),
        ),
    )

    const requestedCaseKeys = new Set<string>()

    for (const testCase of requestedCases) {
        const key = getGeneratedCaseKey(testCase.testId, testCase.caseId)

        if (!generatedCaseKeys.has(key) || requestedCaseKeys.has(key)) {
            return false
        }

        requestedCaseKeys.add(key)
    }

    if (requestedCaseKeys.size === 0) {
        return false
    }

    const executedCaseKeys = new Set<string>()

    for (const result of execution.results) {
        const key = getGeneratedCaseKey(result.testId, result.caseId)

        if (!requestedCaseKeys.has(key) || executedCaseKeys.has(key)) {
            return false
        }

        executedCaseKeys.add(key)
    }

    return true
}

// Una modifica delle librerie invalida le analisi che dipendono dalla semantica.
export function createLibraryIndependentAnalysis(analysis: DocumentAnalysis): DocumentAnalysis {
    const result: DocumentAnalysis = {}

    if (analysis.tokens) {
        result.tokens = analysis.tokens
    }

    return result
}
