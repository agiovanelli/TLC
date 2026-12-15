import type {
    AnalyzeRequest,
    AnalyzeResponse,
    GenerateRequest,
    GenerateResponse,
    RunRequest,
    RunResponse,
} from "@/types/compiler"

import { ANALYSIS_PHASE_ORDER } from "@/types/diagnostic"

import type { GenerationReport } from "@/types/generation"

import {
    areStaticReportsConsistent,
    validateExecutionCaseReferences,
} from "@/features/compiler/utils/compilerReportUtils"

import { isReportForSource, isCoverageCompatible } from "@/lib/analysisUtils"

// Verifica la coerenza dei report ricevuti prima di aggiornare lo stato applicativo.
// TODO: validare anche la struttura del JSON al confine con il backend.
export function validateAnalyzeResponse(
    request: AnalyzeRequest,
    response: AnalyzeResponse,
): boolean {
    if (response.requestId !== request.requestId) {
        return false
    }

    if (response.status !== "SUCCESS" && response.status !== "INVALID_SOURCE") {
        return false
    }

    if (!areStaticReportsConsistent(response.reports)) {
        return false
    }

    const report = response.reports.diagnostics

    if (!isReportForSource(report, request.context.source)) {
        return false
    }

    if (report.phases !== undefined) {
        if (!Array.isArray(report.phases)) {
            return false
        }

        const seen = new Set<string>()

        for (const phase of report.phases) {
            if (
                !phase ||
                !ANALYSIS_PHASE_ORDER.includes(phase.phase) ||
                seen.has(phase.phase) ||
                (phase.status !== "COMPLETED" &&
                    phase.status !== "FAILED" &&
                    phase.status !== "NOT_EXECUTED") ||
                (phase.message !== undefined && typeof phase.message !== "string")
            ) {
                return false
            }

            if (response.status === "SUCCESS" && phase.status === "FAILED") {
                return false
            }

            seen.add(phase.phase)
        }
    }

    return true
}

export function validateGenerateResponse(
    request: GenerateRequest,
    response: GenerateResponse,
): boolean {
    if (response.requestId !== request.requestId) {
        return false
    }

    const report = response.report

    if (!isReportForSource(report, request.context.source)) {
        return false
    }

    if (!report.generationId.trim()) {
        return false
    }

    if (
        report.configuration.strategy !== request.configuration.strategy ||
        report.configuration.maxCasesPerTest !== request.configuration.maxCasesPerTest
    ) {
        return false
    }

    const testIds = new Set<string>()

    for (const test of report.tests) {
        if (testIds.has(test.testId)) {
            return false
        }

        testIds.add(test.testId)

        if (test.cases.length > request.configuration.maxCasesPerTest) {
            return false
        }

        const caseIds = new Set<string>()

        const objectiveIds = new Set(test.objectives.map((objective) => objective.id))

        if (objectiveIds.size !== test.objectives.length) {
            return false
        }

        // Gli obiettivi dichiarati come TARGETED devono avere casi associati.
        const targetedObjectiveIds = new Set<string>()

        for (const testCase of test.cases) {
            if (caseIds.has(testCase.caseId)) {
                return false
            }

            caseIds.add(testCase.caseId)

            const validObjectives = testCase.objectiveIds.every((objectiveId) =>
                objectiveIds.has(objectiveId),
            )

            if (
                !validObjectives ||
                new Set(testCase.objectiveIds).size !== testCase.objectiveIds.length
            ) {
                return false
            }

            for (const objectiveId of testCase.objectiveIds) {
                targetedObjectiveIds.add(objectiveId)
            }
        }

        for (const objective of test.objectives) {
            if (!objective.id.trim() || !objective.description.trim()) {
                return false
            }

            switch (objective.status) {
                case "TARGETED":
                    if (!targetedObjectiveIds.has(objective.id)) {
                        return false
                    }
                    break
                case "UNRESOLVED":
                case "LIMIT_REACHED":
                    if (targetedObjectiveIds.has(objective.id) || !objective.reason?.trim()) {
                        return false
                    }
                    break
                default:
                    return false
            }
        }
    }

    return true
}

export function validateRunResponse(
    request: RunRequest,
    response: RunResponse,
    generation: GenerationReport,
): boolean {
    if (response.requestId !== request.requestId) {
        return false
    }

    const { execution, coverage } = response

    if (!isReportForSource(execution, request.context.source)) {
        return false
    }

    if (
        execution.generationId !== request.generationId ||
        execution.generationId !== generation.generationId
    ) {
        return false
    }

    if (!execution.executionId.trim()) {
        return false
    }

    if (!validateExecutionCaseReferences(generation, request.cases, execution)) {
        return false
    }

    if (coverage && !isCoverageCompatible(coverage, execution)) {
        return false
    }

    if (coverage) {
        const generatedTestIds = new Set(generation.tests.map((test) => test.testId))

        const coverageTestIds = new Set<string>()

        for (const test of coverage.tests) {
            if (!generatedTestIds.has(test.testId) || coverageTestIds.has(test.testId)) {
                return false
            }

            coverageTestIds.add(test.testId)
        }
    }

    return true
}
