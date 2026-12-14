import type { AnalysisReportMap } from "./analysis"

import type { GenerationConfiguration, GenerationReport } from "./generation"

import type { ExecutionReport } from "./execution"

import type { CoverageReport } from "./coverage"

export interface CompilerSource {
    documentId: string

    documentName: string

    sourceContent: string
}

export interface CompilerLibrary {
    libraryId: string

    libraryName: string

    file: File
}

export interface CompilerContext {
    source: CompilerSource

    libraries: readonly CompilerLibrary[]

    libraryRevision: number
}

export interface CompilerRequest {
    requestId: string

    context: CompilerContext
}

export type StaticAnalysisKind =
    "diagnostics" | "tokens" | "ast" | "symbols" | "cfg" | "data-flow" | "tests"

export type StaticAnalysisReports = Pick<AnalysisReportMap, "diagnostics"> &
    Partial<Pick<AnalysisReportMap, Exclude<StaticAnalysisKind, "diagnostics">>>

export type AnalysisStatus = "SUCCESS" | "INVALID_SOURCE"

export type AnalyzeRequest = CompilerRequest

export interface AnalyzeResponse {
    requestId: string

    status: AnalysisStatus

    reports: StaticAnalysisReports
}

export interface GenerateRequest extends CompilerRequest {
    configuration: GenerationConfiguration
}

export interface GenerateResponse {
    requestId: string

    report: GenerationReport
}

export interface ExecutionCaseReference {
    testId: string

    caseId: string
}

export interface RunRequest extends CompilerRequest {
    generationId: string

    cases: readonly ExecutionCaseReference[]
}

export interface RunResponse {
    requestId: string

    execution: ExecutionReport

    coverage?: CoverageReport
}
