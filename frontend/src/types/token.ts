import type { SourceRange } from "./source"

export interface LexerToken {

    index: number

    typeId: number

    typeName: string

    lexeme: string

    channel: number

    range?: SourceRange
}

export interface TokenReport {

    documentId: string

    sourceContent: string

    tokens: LexerToken[]
}