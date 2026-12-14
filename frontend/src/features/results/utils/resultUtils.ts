import type {
    AssertionResult,
    CaseExecutionResult,
    ExecutionReport,
    ExecutionDisplayStatus,
    ExecutionStatusFilter,
    RuntimeValue,
} from "@/types/execution"

import type { GeneratedTestCase, GenerationReport } from "@/types/generation"

import { formatCaseInputs, getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"

export const EXECUTION_STATUS_LABELS: Record<ExecutionDisplayStatus, string> = {
    PASS: "Passed",
    FAIL: "Failed",
    ERROR: "Error",
    NO_ASSERTIONS: "No assertions",
    NOT_EXECUTED: "Not executed",
    NOT_SELECTED: "Not selected",
    NOT_RUN: "Not run yet",
}

export const EXECUTION_STATUS_ORDER: readonly Exclude<ExecutionDisplayStatus, "NOT_RUN">[] = [
    "PASS",
    "FAIL",
    "ERROR",
    "NO_ASSERTIONS",
    "NOT_EXECUTED",
    "NOT_SELECTED",
]

export const EMPTY_ASSERTION_RESULTS: readonly AssertionResult[] = []

export interface ExecutionResultRow {
    key: string

    testId: string
    testName: string

    testCase: GeneratedTestCase

    status: ExecutionDisplayStatus

    result?: CaseExecutionResult
}

export interface ExecutionStatistics {
    totalCount: number
    requestedCount: number
    executedCount: number

    passedCount: number
    failedCount: number
    errorCount: number
    noAssertionsCount: number
    notExecutedCount: number
    notSelectedCount: number
    notRunCount: number

    assertionCount: number
    passedAssertionCount: number
    failedAssertionCount: number

    passRate: number | null
}

export interface ExecutionFilters {
    testId: string | null
    status: ExecutionStatusFilter
    searchQuery: string
}

export function isExecutionForGeneration(
    execution: ExecutionReport,
    generation: GenerationReport,
): boolean {
    return (
        execution.documentId === generation.documentId &&
        execution.sourceContent === generation.sourceContent &&
        execution.generationId === generation.generationId
    )
}

export function createExecutionRows(
    generation: GenerationReport | undefined,
    execution: ExecutionReport | undefined,
): ExecutionResultRow[] {
    if (!generation || !execution || !isExecutionForGeneration(execution, generation)) {
        return []
    }

    const resultsByKey = createExecutionResultIndex(generation, execution)

    const requestedCaseKeys = createRequestedCaseIndex(execution)

    return generation.tests.flatMap((test) =>
        getTestExecutionRows(
            test.testId,
            test.testName,
            test.cases,
            resultsByKey,
            requestedCaseKeys,
        ),
    )
}

export function getExecutionStatistics(rows: readonly ExecutionResultRow[]): ExecutionStatistics {
    let passedCount = 0
    let failedCount = 0
    let errorCount = 0
    let noAssertionsCount = 0
    let notExecutedCount = 0
    let notSelectedCount = 0
    let notRunCount = 0

    let passedAssertionCount = 0
    let failedAssertionCount = 0

    for (const row of rows) {
        switch (row.status) {
            case "PASS":
                passedCount++
                break

            case "FAIL":
                failedCount++
                break

            case "ERROR":
                errorCount++
                break

            case "NO_ASSERTIONS":
                noAssertionsCount++
                break

            case "NOT_EXECUTED":
                notExecutedCount++
                break

            case "NOT_SELECTED":
                notSelectedCount++
                break

            case "NOT_RUN":
                notRunCount++
                break
        }

        for (const assertion of row.result?.assertions ?? []) {
            if (assertion.status === "PASS") {
                passedAssertionCount++
            } else {
                failedAssertionCount++
            }
        }
    }

    const totalCount = rows.length

    const executedCount = passedCount + failedCount + errorCount + noAssertionsCount

    const requestedCount = executedCount + notExecutedCount

    return {
        totalCount,
        requestedCount,
        executedCount,

        passedCount,
        failedCount,
        errorCount,
        noAssertionsCount,
        notExecutedCount,
        notSelectedCount,
        notRunCount,

        assertionCount: passedAssertionCount + failedAssertionCount,

        passedAssertionCount,
        failedAssertionCount,

        passRate: executedCount > 0 ? (passedCount / executedCount) * 100 : null,
    }
}

export function filterExecutionRows(
    rows: ExecutionResultRow[],
    filters: ExecutionFilters,
): ExecutionResultRow[] {
    const query = filters.searchQuery.trim().toLowerCase()

    return rows.filter((row) => {
        if (filters.testId !== null && row.testId !== filters.testId) {
            return false
        }

        if (filters.status !== "all" && row.status !== filters.status) {
            return false
        }

        if (!query) {
            return true
        }

        return [
            row.testId,

            row.testName,

            row.testCase.caseId,

            row.testCase.caseName,

            row.status,

            EXECUTION_STATUS_LABELS[row.status],

            formatCaseInputs(row.testCase),

            row.result?.error?.code ?? "",

            row.result?.error?.message ?? "",
        ].some((value) => value.toLowerCase().includes(query))
    })
}

export function formatRuntimeValue(value: RuntimeValue): string {
    if (value === null) {
        return "NULL"
    }

    if (typeof value === "boolean") {
        return value ? "TRUE" : "FALSE"
    }

    if (typeof value === "string") {
        return JSON.stringify(value)
    }

    return String(value)
}

export function formatDuration(durationMs: number | undefined): string {
    if (durationMs === undefined || !Number.isFinite(durationMs) || durationMs < 0) {
        return "—"
    }

    if (durationMs >= 1000) {
        return `${(durationMs / 1000).toFixed(2)} s`
    }

    return `${Number(durationMs.toFixed(2))} ms`
}

export function getPassedAssertionCount(assertions: readonly AssertionResult[]): number {
    return assertions.reduce((count, assertion) => count + (assertion.status === "PASS" ? 1 : 0), 0)
}

export function createExecutionResultIndex(
    generation: GenerationReport | undefined,
    execution: ExecutionReport | undefined,
): ReadonlyMap<string, CaseExecutionResult> {
    if (!generation || !execution || !isExecutionForGeneration(execution, generation)) {
        return new Map()
    }

    return new Map(
        execution.results.map(
            (result) => [getGeneratedCaseKey(result.testId, result.caseId), result] as const,
        ),
    )
}

export function getCaseExecutionResult(
    results: ReadonlyMap<string, CaseExecutionResult>,
    testId: string,
    caseId: string,
): CaseExecutionResult | undefined {
    return results.get(getGeneratedCaseKey(testId, caseId))
}

// Undefined means no valid execution exists for this generation.
export function createRequestedCaseIndex(
    execution: ExecutionReport | undefined,
): ReadonlySet<string> | undefined {
    if (!execution) {
        return undefined
    }

    return new Set(
        execution.requestedCases.map((testCase) =>
            getGeneratedCaseKey(testCase.testId, testCase.caseId),
        ),
    )
}

export function getCaseExecutionStatus(
    result: CaseExecutionResult | undefined,
    requestedCaseKeys: ReadonlySet<string> | undefined,
    testId: string,
    caseId: string,
): ExecutionDisplayStatus {
    if (!requestedCaseKeys) {
        return "NOT_RUN"
    }

    if (!requestedCaseKeys.has(getGeneratedCaseKey(testId, caseId))) {
        return "NOT_SELECTED"
    }

    return result?.status ?? "NOT_EXECUTED"
}

export function getTestExecutionRows(
    testId: string,
    testName: string,
    cases: readonly GeneratedTestCase[],
    results: ReadonlyMap<string, CaseExecutionResult>,
    requestedCaseKeys: ReadonlySet<string> | undefined,
): ExecutionResultRow[] {
    return cases.map((testCase) => {
        const key = getGeneratedCaseKey(testId, testCase.caseId)

        const result = results.get(key)

        return {
            key,
            testId,
            testName,
            testCase,
            status: getCaseExecutionStatus(result, requestedCaseKeys, testId, testCase.caseId),
            result,
        }
    })
}

export function getAggregateExecutionStatus(
    statistics: ExecutionStatistics,
): ExecutionDisplayStatus {
    if (statistics.errorCount > 0) {
        return "ERROR"
    }

    if (statistics.failedCount > 0) {
        return "FAIL"
    }

    if (statistics.requestedCount === 0) {
        return statistics.notSelectedCount > 0 ? "NOT_SELECTED" : "NOT_RUN"
    }

    if (statistics.notExecutedCount > 0) {
        return "NOT_EXECUTED"
    }

    if (statistics.noAssertionsCount > 0) {
        return "NO_ASSERTIONS"
    }

    return "PASS"
}

export function formatExecutionStatistics(statistics: ExecutionStatistics): string {
    if (statistics.totalCount === 0) {
        return "No cases"
    }

    if (statistics.notRunCount === statistics.totalCount) {
        return `${statistics.totalCount} not run yet`
    }

    const parts: string[] = []

    if (statistics.passedCount > 0) {
        parts.push(`${statistics.passedCount} passed`)
    }

    if (statistics.failedCount > 0) {
        parts.push(`${statistics.failedCount} failed`)
    }

    if (statistics.errorCount > 0) {
        parts.push(`${statistics.errorCount} errors`)
    }

    if (statistics.noAssertionsCount > 0) {
        parts.push(`${statistics.noAssertionsCount} without assertions`)
    }

    if (statistics.notExecutedCount > 0) {
        parts.push(`${statistics.notExecutedCount} not executed`)
    }

    if (statistics.notSelectedCount > 0) {
        parts.push(`${statistics.notSelectedCount} not selected`)
    }

    if (statistics.notRunCount > 0) {
        parts.push(`${statistics.notRunCount} not run yet`)
    }

    return parts.join(" · ")
}
