import type { SourceRange } from "./source"

export type DiagnosticSeverity =
    | "error"
    | "warning"
    | "info"

export type DiagnosticPhase =
    | "lexical"
    | "syntactic"
    | "semantic"
    | "control-flow"
    | "data-flow"
    | "test-analysis"

export interface Diagnostic {

    id: string

    code: string

    severity: DiagnosticSeverity

    phase: DiagnosticPhase

    message: string

    range?: SourceRange
}

export interface DiagnosticReport {

    documentId: string

    sourceContent: string

    diagnostics: Diagnostic[]
}

export type DiagnosticFilter =
    | "all"
    | DiagnosticSeverity