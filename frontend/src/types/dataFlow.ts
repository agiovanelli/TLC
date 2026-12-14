import type { AnalysisReport } from "./analysis"
import type { SourceRange } from "./source"

export type DataFlowViewMode = "graph" | "chains" | "blocks"

export interface DataFlowVariable {
    symbolId: string

    name: string

    scopeName: string
}

export type DataFlowOccurrenceKind = "DEFINITION" | "USE"

export interface DataFlowOccurrence {
    id: string

    symbolId: string

    kind: DataFlowOccurrenceKind

    blockId: string

    instructionId?: string

    text: string

    range?: SourceRange
}

export interface DefUseChain {
    id: string

    symbolId: string

    definitionId: string

    useId: string
}

export interface DataFlowBlock {
    blockId: string

    label: string

    gen: string[]

    kill: string[]

    in: string[]

    out: string[]

    range?: SourceRange
}

export interface TestDataFlow {
    testId: string

    testName: string

    variables: DataFlowVariable[]

    occurrences: DataFlowOccurrence[]

    chains: DefUseChain[]

    blocks: DataFlowBlock[]
}

export interface DataFlowReport extends AnalysisReport {
    tests: TestDataFlow[]
}
