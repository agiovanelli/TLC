import type { AnalysisReport } from "./analysis"

import type { SourceRange } from "./source"

export type GenerationStrategy = "BOUNDARY" | "BRANCH" | "DEF_USE" | "COMBINED"

export interface GenerationConfiguration {
    strategy: GenerationStrategy
    maxCasesPerTest: number
}

export type GenerationObjectiveKind = "BOUNDARY" | "BRANCH" | "DEF_USE"

export interface GenerationObjective {
    id: string

    kind: GenerationObjectiveKind

    description: string

    targetId?: string

    range?: SourceRange
}

export interface TestCaseInput {
    inputId: string

    symbolId: string

    name: string

    value: number
}

export interface GeneratedTestCase {
    caseId: string

    caseName: string

    inputs: TestCaseInput[]

    objectiveIds: string[]
}

export interface TestGenerationResult {
    testId: string

    testName: string

    objectives: GenerationObjective[]

    cases: GeneratedTestCase[]

    warnings: string[]
}

export interface GenerationReport extends AnalysisReport {
    generationId: string

    configuration: GenerationConfiguration

    tests: TestGenerationResult[]
}
