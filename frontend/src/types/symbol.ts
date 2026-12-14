import type { InferredType } from "./language"
import type { SourceRange } from "./source"
import type { AnalysisReport } from "./analysis"

export type SymbolKind = "variable" | "input" | "loop-index"

export type SymbolType = InferredType

export type SymbolKindFilter = "all" | SymbolKind

export interface SymbolDescriptor {
    id: string
    name: string
    type: SymbolType
    kind: SymbolKind
    scopeId: string
    scopeName: string
    mutable: boolean
    nullable: boolean | null
    declaration?: SourceRange
}

export interface SymbolReport extends AnalysisReport {
    symbols: SymbolDescriptor[]
}
