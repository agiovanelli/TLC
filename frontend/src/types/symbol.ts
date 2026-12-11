import type { LanguageType } from "./function"
import type { SourceRange } from "./source"

export type SymbolKind =
    | "variable"
    | "input"
    | "loop-index"

export type SymbolType =
    | Exclude<LanguageType, "VOID">
    | "NULL"
    | "UNKNOWN"

export type SymbolKindFilter =
    | "all"
    | SymbolKind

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

export interface SymbolReport {

    documentId: string

    sourceContent: string

    symbols: SymbolDescriptor[]
}