import { describe, expect, it } from "vitest"
import type { TestCoverageResult } from "@/types/coverage"
import {
    createCoverageRows,
    getCoverageStatistics,
    filterCoverageRows,
    createGraphCoverageOverlay,
} from "@/features/coverage/utils/coverageUtils"
import { createCoverageFixture } from "../../fixtures/reportFixture"

function createCoverageTests(): TestCoverageResult[] {
    return [
        {
            testId: "test-1",
            testName: "First",
            metrics: [
                {
                    kind: "BRANCH",
                    targets: [
                        { id: "b1", label: "True branch", covered: true, targetId: "edge-1" },
                        { id: "b2", label: "False branch", covered: false, targetId: "edge-2" },
                    ],
                },
                { kind: "STATEMENT", targets: [] },
            ],
        },
        {
            testId: "test-2",
            testName: "Second",
            metrics: [
                {
                    kind: "BRANCH",
                    targets: [
                        { id: "b1", label: "True branch", covered: true, targetId: "edge-1" },
                    ],
                },
            ],
        },
    ]
}

describe("coverage statistics", () => {
    it("aggregates counts rather than averaging test percentages", () => {
        const branch = getCoverageStatistics(createCoverageTests()).find(
            (metric) => metric.kind === "BRANCH",
        )
        expect(branch).toMatchObject({
            available: true,
            totalCount: 3,
            coveredCount: 2,
            uncoveredCount: 1,
        })
        expect(branch?.percentage).toBeCloseTo(200 / 3)
    })

    it("distinguishes an empty metric from an absent metric", () => {
        const statistics = getCoverageStatistics(createCoverageTests())
        expect(statistics.find((metric) => metric.kind === "STATEMENT")).toMatchObject({
            available: true,
            totalCount: 0,
            percentage: null,
        })
        expect(statistics.find((metric) => metric.kind === "DEF_USE")).toMatchObject({
            available: false,
            totalCount: 0,
            percentage: null,
        })
    })

    it("uses distinct keys for targets from different tests and filters correctly", () => {
        const rows = createCoverageRows(createCoverageTests())
        expect(new Set(rows.map((row) => row.key)).size).toBe(3)
        const filtered = filterCoverageRows(rows, {
            kind: "BRANCH",
            status: "uncovered",
            searchQuery: " FALSE ",
        })
        expect(filtered.map((row) => row.target.id)).toEqual(["b2"])
        expect(
            filterCoverageRows(rows, { kind: "DEF_USE", status: "all", searchQuery: "" }),
        ).toEqual([])
    })
})

describe("graph coverage", () => {
    it("preserves covered edges when multiple targets refer to the same edge", () => {
        const tests = createCoverageTests()
        tests[0].metrics[0].targets.push(
            { id: "duplicate", label: "Other target", covered: false, targetId: "edge-1" },
            { id: "unmapped", label: "Unmapped", covered: true },
        )
        const overlay = createGraphCoverageOverlay(
            createCoverageFixture(undefined, { tests }),
            "test-1",
            "BRANCH",
        )
        expect(overlay?.edges).toEqual(
            new Map([
                ["edge-1", "covered"],
                ["edge-2", "uncovered"],
            ]),
        )
    })

    it("returns no overlay for missing tests, metrics or mapped edges", () => {
        const report = createCoverageFixture(undefined, { tests: createCoverageTests() })
        expect(createGraphCoverageOverlay(report, "missing", "BRANCH")).toBeUndefined()
        expect(createGraphCoverageOverlay(report, "test-1", "DEF_USE")).toBeUndefined()
        report.tests[0].metrics[0].targets = [{ id: "unmapped", label: "Unmapped", covered: true }]
        expect(createGraphCoverageOverlay(report, "test-1", "BRANCH")).toBeUndefined()
    })
})
