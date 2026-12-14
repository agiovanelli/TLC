import type { AnalysisReport } from "./analysis"
import type { SourceRange } from "./source"

export type CoverageKind = "STATEMENT" | "BRANCH" | "DEF_USE"

export type CoverageKindFilter = "all" | CoverageKind

export type CoverageStatusFilter = "all" | "covered" | "uncovered"

export type ResultsViewMode = "execution" | "coverage"

export interface CoverageTarget {
    id: string

    label: string

    description?: string

    covered: boolean

    targetId?: string

    range?: SourceRange
}

export interface CoverageMetric {
    kind: CoverageKind

    targets: CoverageTarget[]
}

export interface TestCoverageResult {
    testId: string

    testName: string

    metrics: CoverageMetric[]
}

export interface CoverageReport extends AnalysisReport {
    generationId: string

    executionId: string

    tests: TestCoverageResult[]
}
