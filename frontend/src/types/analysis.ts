import type { DiagnosticReport } from "./diagnostic"
import type { TokenReport } from "./token"
import type { SymbolReport } from "./symbol"
import type { ASTReport } from "./ast"
import type { CFGReport } from "./cfg"
import type { DataFlowReport } from "./dataFlow"

export interface AnalysisReport {
    documentId: string

    sourceContent: string
}

export interface AnalysisReportMap {
    diagnostics: DiagnosticReport

    tokens: TokenReport

    symbols: SymbolReport

    ast: ASTReport

    cfg: CFGReport

    "data-flow": DataFlowReport
}

export type AnalysisKind = keyof AnalysisReportMap

export type DocumentAnalysis = Partial<AnalysisReportMap>

export type AnalysisReports = Record<string, DocumentAnalysis>
