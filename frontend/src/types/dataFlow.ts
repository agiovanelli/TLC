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

// Facts describe the compiler's abstract state at block entry and exit.
// An absent analysis is unavailable; an empty set is a computed result.
export type BlockAnalysisKind =
    | "reaching-definitions"
    | "definite-assignment"
    | "live-variables"
    | "constants"
    | "domains"
    | "nullability"
    | "call-dependencies"

export interface BlockFacts<T> {
    in: T[]
    out: T[]
}

export interface ConstantFact {
    symbolId: string
    value: string | number | boolean | null
}

export interface DomainFact {
    symbolId: string
    minimum: number | null
    maximum: number | null
}

export interface NullabilityFact {
    symbolId: string
    state: "NON_NULL" | "NULL" | "MAYBE_NULL"
}

export interface CallAssertionDependency {
    callId: string
    callText: string
    range?: SourceRange
    assertionIds: string[]
    assertionTexts: string[]
}

export interface ExtendedBlockAnalyses {
    definiteAssignment?: BlockFacts<string>
    liveVariables?: BlockFacts<string>
    constants?: BlockFacts<ConstantFact>
    domains?: BlockFacts<DomainFact>
    nullability?: BlockFacts<NullabilityFact>
    callDependencies?: CallAssertionDependency[]
}

export interface DataFlowBlock {
    blockId: string

    label: string

    analyses?: ExtendedBlockAnalyses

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
