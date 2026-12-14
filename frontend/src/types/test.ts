import type { AnalysisReport } from "./analysis"
import type { SourceRange } from "./source"

export interface IntegerInputDomain {
    minimum: number
    maximum: number
}

export interface TestInput {
    id: string

    symbolId: string

    name: string

    type: "INTEGER"

    domain: IntegerInputDomain

    range?: SourceRange
}

export interface TestDefinition {
    testId: string

    testName: string

    inputs: TestInput[]

    instructionCount: number

    assertionCount: number

    range?: SourceRange
}

export interface TestDefinitionReport extends AnalysisReport {
    tests: TestDefinition[]
}
