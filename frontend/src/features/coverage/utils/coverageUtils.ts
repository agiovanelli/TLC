import type {
    CoverageKind,
    CoverageKindFilter,
    CoverageReport,
    CoverageStatusFilter,
    CoverageTarget,
    TestCoverageResult,
} from "@/types/coverage"

import type { ExecutionReport } from "@/types/execution"
import type { GenerationReport } from "@/types/generation"

import { isExecutionForGeneration } from "@/features/results/utils/resultUtils"

import type {
    GraphCoverageOverlay,
    GraphCoverageStatus,
} from "@/types/graphCoverage"

export const COVERAGE_KIND_LABELS: Record<CoverageKind, string> = {
    STATEMENT: "Statement coverage",
    BRANCH: "Branch coverage",
    DEF_USE: "Def-Use coverage",
}

export const COVERAGE_KIND_ORDER: readonly CoverageKind[] = [
    "STATEMENT",
    "BRANCH",
    "DEF_USE",
]

export const EMPTY_COVERAGE_TESTS: readonly TestCoverageResult[] = []

export interface CoverageRow {
    key: string

    testId: string

    testName: string

    kind: CoverageKind

    target: CoverageTarget
}

export interface CoverageStatistics {
    kind: CoverageKind

    available: boolean

    totalCount: number

    coveredCount: number

    uncoveredCount: number

    percentage: number | null
}

export interface CoverageFilters {
    kind: CoverageKindFilter

    status: CoverageStatusFilter

    searchQuery: string
}

export function isCoverageForExecution(
    coverage: CoverageReport,
    execution: ExecutionReport,
    generation: GenerationReport,
): boolean {
    return (
        isExecutionForGeneration(execution, generation) &&
        coverage.documentId === execution.documentId &&
        coverage.sourceContent === execution.sourceContent &&
        coverage.generationId === execution.generationId &&
        coverage.executionId === execution.executionId
    )
}

export function createCoverageRows(
    tests: readonly TestCoverageResult[],
): CoverageRow[] {
    return tests.flatMap((test) =>
        test.metrics.flatMap((metric) =>
            metric.targets.map((target) => ({
                key: JSON.stringify([
                    test.testId,
                    metric.kind,
                    target.id,
                ]),

                testId: test.testId,

                testName: test.testName,

                kind: metric.kind,

                target,
            })),
        ),
    )
}

export function getCoverageStatistics(
    tests: readonly TestCoverageResult[],
): CoverageStatistics[] {
    return COVERAGE_KIND_ORDER.map((kind) => {
        let available = false
        let totalCount = 0
        let coveredCount = 0

        for (const test of tests) {
            for (const metric of test.metrics) {
                if (metric.kind !== kind) {
                    continue
                }

                available = true

                totalCount += metric.targets.length

                for (const target of metric.targets) {
                    if (target.covered) {
                        coveredCount++
                    }
                }
            }
        }

        return {
            kind,

            available,

            totalCount,

            coveredCount,

            uncoveredCount:
                totalCount - coveredCount,

            percentage:
                totalCount > 0
                    ? (coveredCount / totalCount) * 100
                    : null,
        }
    })
}

export function filterCoverageRows(
    rows: readonly CoverageRow[],
    filters: CoverageFilters,
): CoverageRow[] {
    const query =
        filters.searchQuery.trim().toLowerCase()

    return rows.filter((row) => {
        if (
            filters.kind !== "all" &&
            row.kind !== filters.kind
        ) {
            return false
        }

        if (
            filters.status === "covered" &&
            !row.target.covered
        ) {
            return false
        }

        if (
            filters.status === "uncovered" &&
            row.target.covered
        ) {
            return false
        }

        if (!query) {
            return true
        }

        const position = row.target.range
            ? `${row.target.range.start.line}:${row.target.range.start.column}`
            : ""

        return [
            row.testId,
            row.testName,
            row.kind,
            COVERAGE_KIND_LABELS[row.kind],
            row.target.id,
            row.target.label,
            row.target.description ?? "",
            row.target.targetId ?? "",
            row.target.covered
                ? "covered"
                : "uncovered",
            position,
        ].some((value) =>
            value.toLowerCase().includes(query),
        )
    })
}

export function formatCoveragePercentage(
    percentage: number | null,
): string {
    if (percentage === null) {
        return "N/A"
    }

    return `${Number(percentage.toFixed(1))}%`
}

export function createGraphCoverageOverlay(
    report: CoverageReport,
    testId: string,
    kind: "BRANCH" | "DEF_USE",
): GraphCoverageOverlay | undefined {
    const test = report.tests.find(
        (item) => item.testId === testId,
    )

    const metric = test?.metrics.find(
        (item) => item.kind === kind,
    )

    if (!metric) {
        return undefined
    }

    const edges = new Map<string, GraphCoverageStatus>()

    for (const target of metric.targets) {
        if (!target.targetId) {
            continue
        }

        const previous = edges.get(target.targetId)

        const covered =
            target.covered || previous === "covered"

        edges.set(
            target.targetId,
            covered ? "covered" : "uncovered",
        )
    }

    if (edges.size === 0) {
        return undefined
    }

    return {
        edges,
    }
}