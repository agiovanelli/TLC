import type {
    AssertionResult,
    CaseExecutionResult,
    ExecutionReport,
    ExecutionStatus,
    ExecutionStatusFilter,
    RuntimeValue,
} from "@/types/execution"

import type { GeneratedTestCase, GenerationReport } from "@/types/generation"

import { formatCaseInputs, getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"

export const EXECUTION_STATUS_LABELS: Record<ExecutionStatus, string> = {
    PASS: "Passed",
    FAIL: "Failed",
    ERROR: "Error",
    NO_ASSERTIONS: "No assertions",
    NOT_EXECUTED: "Not executed",
}

export const EXECUTION_STATUS_ORDER: readonly ExecutionStatus[] = [
    "PASS",
    "FAIL",
    "ERROR",
    "NO_ASSERTIONS",
    "NOT_EXECUTED",
]

export const EMPTY_ASSERTION_RESULTS: readonly AssertionResult[] = []

export interface ExecutionResultRow {
    key: string

    testId: string
    testName: string

    testCase: GeneratedTestCase

    status: ExecutionStatus

    result?: CaseExecutionResult
}

export interface ExecutionStatistics {
    totalCount: number
    executedCount: number

    passedCount: number
    failedCount: number
    errorCount: number
    noAssertionsCount: number
    notExecutedCount: number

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

    return generation.tests.flatMap((test) =>
        getTestExecutionRows(test.testId, test.testName, test.cases, resultsByKey),
    )
}

export function getExecutionStatistics(rows: readonly ExecutionResultRow[]): ExecutionStatistics {
    let passedCount = 0
    let failedCount = 0
    let errorCount = 0
    let noAssertionsCount = 0
    let notExecutedCount = 0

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

    const executedCount = totalCount - notExecutedCount

    return {
        totalCount,
        executedCount,

        passedCount,
        failedCount,
        errorCount,
        noAssertionsCount,
        notExecutedCount,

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

export function getTestExecutionRows(
    testId: string,
    testName: string,
    cases: readonly GeneratedTestCase[],
    results: ReadonlyMap<string, CaseExecutionResult>,
): ExecutionResultRow[] {
    return cases.map((testCase) => {
        const key = getGeneratedCaseKey(testId, testCase.caseId)

        const result = results.get(key)

        return {
            key,
            testId,
            testName,
            testCase,
            status: result?.status ?? "NOT_EXECUTED",
            result,
        }
    })
}

export function getAggregateExecutionStatus(statistics: ExecutionStatistics): ExecutionStatus {
    if (statistics.errorCount > 0) {
        return "ERROR"
    }

    if (statistics.failedCount > 0) {
        return "FAIL"
    }

    if (statistics.totalCount === 0 || statistics.notExecutedCount > 0) {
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

    if (statistics.executedCount === 0) {
        return `${statistics.totalCount} not executed`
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
        parts.push(`${statistics.notExecutedCount} pending`)
    }

    return parts.join(" · ")
}
