import type { SourceRange } from "./source"
import type { AnalysisReport } from "./analysis"

export interface LexerToken {
    index: number
    typeId: number
    typeName: string
    lexeme: string
    channel: number
    range?: SourceRange
}

export interface TokenReport extends AnalysisReport {
    tokens: LexerToken[]
}
