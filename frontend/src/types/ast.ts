import type { AnalysisReport } from "./analysis"

import type { SourceRange } from "./source"

export type ASTAttributeValue = string | number | boolean | null

export interface ASTNode {
    id: string

    kind: string

    label: string

    value?: ASTAttributeValue

    range?: SourceRange

    attributes?: Record<string, ASTAttributeValue>

    children: ASTNode[]
}

export interface ASTReport extends AnalysisReport {
    root: ASTNode | null
}
