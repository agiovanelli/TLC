import type { AnalysisReportMap } from "./analysis"

import type { GenerationConfiguration, GenerationReport } from "./generation"

import type { ExecutionCaseReference, ExecutionReportData } from "./execution"

import type { CoverageReport } from "./coverage"

import type { LibraryAnalysisResult } from "./library"

import type { FunctionDescriptor } from "./function"

export type { ExecutionCaseReference } from "./execution"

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

// --------------------------------------------
// Library Discovery
// --------------------------------------------

export interface LibraryDiscoveryRequest {
    requestId: string

    libraryRevision: number

    libraries: readonly CompilerLibrary[]
}

export interface LibraryDiscoveryResponse {
    requestId: string

    libraryRevision: number

    libraries: LibraryAnalysisResult[]

    functions: FunctionDescriptor[]
}

// --------------------------------------------
// Static Analysis
// --------------------------------------------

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

// --------------------------------------------
// Test Generation
// --------------------------------------------

export interface GenerateRequest extends CompilerRequest {
    configuration: GenerationConfiguration
}

export interface GenerateResponse {
    requestId: string

    report: GenerationReport
}

// --------------------------------------------
// Test Execution
// --------------------------------------------

export interface RunRequest extends CompilerRequest {
    generationId: string

    cases: readonly ExecutionCaseReference[]
}

export interface RunResponse {
    requestId: string

    execution: ExecutionReportData

    coverage?: CoverageReport
}
