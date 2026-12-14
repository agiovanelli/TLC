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

export interface DiagnosticReport extends AnalysisReport {
    diagnostics: Diagnostic[]
}

export type DiagnosticFilter = "all" | DiagnosticSeverity
