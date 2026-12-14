import type { AnalysisReport } from "./analysis"
import type { SourceRange } from "./source"

export type ExecutionStatus = "PASS" | "FAIL" | "ERROR" | "NO_ASSERTIONS" | "NOT_EXECUTED"

export type ExecutedCaseStatus = Exclude<ExecutionStatus, "NOT_EXECUTED">

// Presentation states are not runtime outcomes.
export type ExecutionDisplayStatus = ExecutionStatus | "NOT_SELECTED" | "NOT_RUN"

export type ExecutionStatusFilter = "all" | Exclude<ExecutionDisplayStatus, "NOT_RUN">

export type AssertionKind = "AS" | "ASTRUE" | "ASFALSE" | "ASNULL"

export type AssertionStatus = "PASS" | "FAIL"

export type RuntimeValue = string | number | boolean | null

export interface ExecutionCaseReference {
    testId: string

    caseId: string
}

export interface AssertionResult {
    id: string

    assertionId: string

    kind: AssertionKind

    status: AssertionStatus

    expected: RuntimeValue

    actual: RuntimeValue

    message?: string

    range?: SourceRange
}

export interface ExecutionError {
    code: string

    message: string

    range?: SourceRange
}

export interface CaseExecutionResult {
    testId: string

    caseId: string

    status: ExecutedCaseStatus

    durationMs: number

    assertions: AssertionResult[]

    error?: ExecutionError
}

export interface ExecutionReportData extends AnalysisReport {
    executionId: string

    generationId: string

    durationMs: number

    results: CaseExecutionResult[]
}

export interface ExecutionReport extends ExecutionReportData {
    requestedCases: readonly ExecutionCaseReference[]
}

export interface ExecutionInspection {
    documentId: string

    generationId: string

    executionId: string

    testId: string

    caseId: string
}
