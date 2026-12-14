import type { SourceRange } from "./source"
import type { AnalysisReport } from "./analysis"

export type DiagnosticSeverity = "error" | "warning" | "info"

export type DiagnosticPhase =
    "lexical" | "syntactic" | "semantic" | "control-flow" | "data-flow" | "test-analysis"

export interface Diagnostic {
    id: string
    code: string
    severity: DiagnosticSeverity
    phase: DiagnosticPhase
    message: string
    range?: SourceRange
}

export const ANALYSIS_PHASE_ORDER = [
    "lexical",
    "syntactic",
    "ast",
    "semantic",
    "control-flow",
    "data-flow",
    "test-analysis",
] as const

export type AnalysisPhase = (typeof ANALYSIS_PHASE_ORDER)[number]

export type AnalysisPhaseStatus = "COMPLETED" | "FAILED" | "NOT_EXECUTED"

export interface AnalysisPhaseResult {
    phase: AnalysisPhase
    status: AnalysisPhaseStatus
    message?: string
}

export interface DiagnosticReport extends AnalysisReport {
    diagnostics: Diagnostic[]
    phases?: AnalysisPhaseResult[]
}

export type DiagnosticFilter = "all" | DiagnosticSeverity

export type DiagnosticCategory = DiagnosticPhase | "test-quality"

export type DiagnosticCategoryFilter = "all" | DiagnosticCategory
