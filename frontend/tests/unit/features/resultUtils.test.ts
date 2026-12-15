import { describe, expect, it } from "vitest"
import type { CaseExecutionResult, ExecutionDisplayStatus } from "@/types/execution"
import { getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"
import {
    createExecutionRows,
    getCaseExecutionStatus,
    getExecutionStatistics,
    getAggregateExecutionStatus,
    filterExecutionRows,
    getTestExecutionRows,
} from "@/features/results/utils/resultUtils"
import {
    createGenerationFixture,
    createExecutionFixture,
    createCaseFixture,
} from "../../fixtures/reportFixture"

function createResult(overrides: Partial<CaseExecutionResult> = {}): CaseExecutionResult {
    return {
        testId: "test-1",
        caseId: "case-1",
        status: "PASS",
        durationMs: 1,
        assertions: [
            { id: "a1", assertionId: "a1", kind: "AS", status: "PASS", expected: 1, actual: 1 },
        ],
        ...overrides,
    }
}

describe("execution state", () => {
    it("distinguishes not run, not selected and not executed", () => {
        expect(getCaseExecutionStatus(undefined, undefined, "test-1", "case-1")).toBe("NOT_RUN")
        expect(getCaseExecutionStatus(undefined, new Set(), "test-1", "case-1")).toBe(
            "NOT_SELECTED",
        )
        expect(
            getCaseExecutionStatus(
                undefined,
                new Set([getGeneratedCaseKey("test-1", "case-1")]),
                "test-1",
                "case-1",
            ),
        ).toBe("NOT_EXECUTED")
    })

    it("preserves the actual outcome of a requested case", () => {
        const result = createResult({ status: "FAIL" })
        expect(
            getCaseExecutionStatus(
                result,
                new Set([getGeneratedCaseKey(result.testId, result.caseId)]),
                result.testId,
                result.caseId,
            ),
        ).toBe("FAIL")
    })

    it("rejects stale execution reports", () => {
        const generation = createGenerationFixture()
        expect(createExecutionRows(generation, undefined)).toEqual([])
        expect(createExecutionRows(undefined, createExecutionFixture(generation))).toEqual([])
        expect(
            createExecutionRows(
                generation,
                createExecutionFixture(generation, { generationId: "old" }),
            ),
        ).toEqual([])
    })

    it("uses the request snapshot and distinguishes identical local case identifiers", () => {
        const generation = createGenerationFixture()
        const execution = createExecutionFixture(generation, {
            requestedCases: [
                { testId: "test-1", caseId: "case-1" },
                { testId: "test-2", caseId: "case-1" },
            ],
            results: [createResult()],
        })
        const rows = createExecutionRows(generation, execution)
        expect(rows.map((row) => row.status)).toEqual(["PASS", "NOT_SELECTED", "NOT_EXECUTED"])
        expect(getExecutionStatistics(rows)).toMatchObject({
            totalCount: 3,
            requestedCount: 2,
            executedCount: 1,
            passedCount: 1,
            notSelectedCount: 1,
            notExecutedCount: 1,
            passRate: 100,
            assertionCount: 1,
        })
        expect(getAggregateExecutionStatus(getExecutionStatistics(rows))).toBe("NOT_EXECUTED")
        expect(
            filterExecutionRows(rows, {
                testId: "test-2",
                status: "NOT_EXECUTED",
                searchQuery: " SECOND ",
            }),
        ).toEqual([rows[2]])
    })

    it("does not penalize excluded cases in a successful execution", () => {
        const generation = createGenerationFixture()
        const execution = createExecutionFixture(generation, {
            requestedCases: [{ testId: "test-1", caseId: "case-1" }],
            results: [createResult()],
        })
        const stats = getExecutionStatistics(createExecutionRows(generation, execution))
        expect(stats).toMatchObject({
            requestedCount: 1,
            executedCount: 1,
            notSelectedCount: 2,
            passRate: 100,
        })
        expect(getAggregateExecutionStatus(stats)).toBe("PASS")
    })

    it("reports no pass rate before execution", () => {
        const rows = getTestExecutionRows(
            "test-1",
            "First",
            [createCaseFixture()],
            new Map(),
            undefined,
        )
        const stats = getExecutionStatistics(rows)
        expect(stats).toMatchObject({
            notRunCount: 1,
            requestedCount: 0,
            executedCount: 0,
            passRate: null,
        })
        expect(getAggregateExecutionStatus(stats)).toBe("NOT_RUN")
    })
})

describe("aggregate outcomes", () => {
    const scenarios: { statuses: ExecutionDisplayStatus[]; expected: ExecutionDisplayStatus }[] = [
        { statuses: ["PASS", "FAIL", "ERROR"], expected: "ERROR" },
        { statuses: ["FAIL", "NOT_EXECUTED"], expected: "FAIL" },
        { statuses: ["NO_ASSERTIONS", "NOT_EXECUTED"], expected: "NOT_EXECUTED" },
        { statuses: ["PASS", "NO_ASSERTIONS"], expected: "NO_ASSERTIONS" },
        { statuses: ["NOT_SELECTED"], expected: "NOT_SELECTED" },
        { statuses: [], expected: "NOT_RUN" },
    ]
    it.each(scenarios)("returns $expected for $statuses", ({ statuses, expected }) => {
        const rows = statuses.map((status, index) => ({
            key: String(index),
            testId: "test-1",
            testName: "First",
            testCase: createCaseFixture(String(index)),
            status,
        }))
        expect(getAggregateExecutionStatus(getExecutionStatistics(rows))).toBe(expected)
    })

    it("counts assertions separately from executed cases", () => {
        const generation = createGenerationFixture()
        const execution = createExecutionFixture(generation, {
            results: [
                createResult(),
                createResult({
                    caseId: "case-2",
                    status: "FAIL",
                    assertions: [
                        {
                            id: "a2",
                            assertionId: "a2",
                            kind: "AS",
                            status: "FAIL",
                            expected: 1,
                            actual: 2,
                        },
                    ],
                }),
            ],
        })
        expect(getExecutionStatistics(createExecutionRows(generation, execution))).toMatchObject({
            executedCount: 2,
            passedCount: 1,
            failedCount: 1,
            assertionCount: 2,
            passedAssertionCount: 1,
            failedAssertionCount: 1,
            passRate: 50,
        })
    })
})
