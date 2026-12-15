import { describe, expect, it } from "vitest"
import {
    getGeneratedCaseKey,
    getSelectedGeneratedCases,
    getCaseSelectionState,
    getGenerationObjectiveSummary,
} from "@/features/generation/utils/generationUtils"
import { createGenerationFixture } from "../../fixtures/reportFixture"

describe("generated case selection", () => {
    it("selects all cases by default", () => {
        expect(getSelectedGeneratedCases(createGenerationFixture(), [])).toHaveLength(3)
    })

    it("excludes a case only within its own test", () => {
        const selected = getSelectedGeneratedCases(createGenerationFixture(), [
            getGeneratedCaseKey("test-1", "case-1"),
        ])
        expect(selected.map(({ testId, testCase }) => [testId, testCase.caseId])).toEqual([
            ["test-1", "case-2"],
            ["test-2", "case-1"],
        ])
    })

    it("does not collide when identifiers contain separators", () => {
        expect(getGeneratedCaseKey("a:b", "c")).not.toBe(getGeneratedCaseKey("a", "b:c"))
    })

    it("returns no cases when all are excluded", () => {
        const report = createGenerationFixture()
        const keys = report.tests.flatMap((test) =>
            test.cases.map((item) => getGeneratedCaseKey(test.testId, item.caseId)),
        )
        expect(getSelectedGeneratedCases(report, keys)).toEqual([])
    })

    it("distinguishes full, partial, empty and absent selections", () => {
        const keys = ["a", "b"]
        expect(getCaseSelectionState(keys, new Set<string>())).toEqual({
            totalCount: 2,
            selectedCount: 2,
            checked: true,
            indeterminate: false,
        })
        expect(getCaseSelectionState(keys, new Set(["a"]))).toEqual({
            totalCount: 2,
            selectedCount: 1,
            checked: false,
            indeterminate: true,
        })
        expect(getCaseSelectionState(keys, new Set(keys))).toEqual({
            totalCount: 2,
            selectedCount: 0,
            checked: false,
            indeterminate: false,
        })
        expect(getCaseSelectionState([], new Set<string>())).toEqual({
            totalCount: 0,
            selectedCount: 0,
            checked: false,
            indeterminate: false,
        })
    })
})

describe("generation objectives", () => {
    it("counts each objective once per case and keeps declared statuses", () => {
        const test = createGenerationFixture().tests[0]
        test.objectives = [
            { id: "o1", kind: "BRANCH", description: "Branch", status: "TARGETED" },
            {
                id: "o2",
                kind: "BRANCH",
                description: "Other branch",
                status: "UNRESOLVED",
                reason: "No candidate",
            },
            {
                id: "o3",
                kind: "BOUNDARY",
                description: "Boundary",
                status: "LIMIT_REACHED",
                reason: "Case limit",
            },
        ]
        test.cases[0].objectiveIds = ["o1", "o1"]
        test.cases[1].objectiveIds = ["o1"]
        const summary = getGenerationObjectiveSummary(test)
        expect(summary.counts).toEqual({ TARGETED: 1, UNRESOLVED: 1, LIMIT_REACHED: 1 })
        expect(summary.rows.map((row) => row.caseCount)).toEqual([2, 0, 0])
    })
})
