export interface SourceDocument {
    id: string
    name: string
    content: string
    savedContent: string | null
}

export interface CursorPosition {
    line: number
    column: number
}
