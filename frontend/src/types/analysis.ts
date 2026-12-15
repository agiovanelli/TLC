import type { DiagnosticReport } from "./diagnostic"
import type { TokenReport } from "./token"
import type { SymbolReport } from "./symbol"
import type { ASTReport } from "./ast"
import type { CFGReport } from "./cfg"
import type { DataFlowReport } from "./dataFlow"
import type { TestDefinitionReport } from "./test"
import type { GenerationReport } from "./generation"
import type { ExecutionReport } from "./execution"
import type { CoverageReport } from "./coverage"

// I tipi dei report sono definiti separatamente per evitare dipendenze circolari.
export type { AnalysisReport } from "./report"

// Associa ogni tipo di analisi al relativo report.

export interface AnalysisReportMap {
    diagnostics: DiagnosticReport
    tokens: TokenReport
    symbols: SymbolReport
    ast: ASTReport
    cfg: CFGReport
    "data-flow": DataFlowReport
    tests: TestDefinitionReport
    generation: GenerationReport
    execution: ExecutionReport
    coverage: CoverageReport
}

export type AnalysisKind = keyof AnalysisReportMap

export type DocumentAnalysis = Partial<AnalysisReportMap>

export type AnalysisReports = Record<string, DocumentAnalysis>
