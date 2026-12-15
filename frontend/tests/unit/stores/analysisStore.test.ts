import { beforeEach, describe, expect, it } from "vitest"
import { useAnalysisStore } from "@/stores/analysisStore"
import {
    createAnalyzeFixture,
    createRunRequestFixture,
    createRunResponseFixture,
} from "../../fixtures/compilerFixture"
import {
    createGenerationFixture,
    createCoverageFixture,
    createExecutionFixture,
} from "../../fixtures/reportFixture"
import { createDocumentFixture } from "../../fixtures/documentFixture"
const state = useAnalysisStore.getState
const id = createDocumentFixture().id
function seedExecution() {
    const generation = createGenerationFixture()
    expect(state().applyAnalyzeResponse(createAnalyzeFixture())).toBe(true)
    expect(state().applyGenerateResponse({ requestId: "generate", report: generation })).toBe(true)
    const request = createRunRequestFixture(generation)
    const response = createRunResponseFixture(request, generation)
    response.coverage = createCoverageFixture(createExecutionFixture(generation))
    expect(state().applyRunResponse(request, response)).toBe(true)
    return { generation, request, response }
}
describe("analysisStore", () => {
    beforeEach(() => useAnalysisStore.setState(useAnalysisStore.getInitialState(), true))
    it("replaces analysis and removes derived reports only for the affected document", () => {
        seedExecution()
        const other = createDocumentFixture({ id: "other" })
        state().applyAnalyzeResponse(createAnalyzeFixture("other", other))
        const previousOther = state().reports.other
        state().applyAnalyzeResponse(createAnalyzeFixture())
        expect(state().reports[id].generation).toBeUndefined()
        expect(state().reports[id].execution).toBeUndefined()
        expect(state().reports[id].coverage).toBeUndefined()
        expect(state().reports.other).toBe(previousOther)
    })
    it("rejects inconsistent static reports without changing state", () => {
        seedExecution()
        const previous = state().reports
        const response = createAnalyzeFixture()
        response.reports.tokens!.sourceContent = "old"
        expect(state().applyAnalyzeResponse(response)).toBe(false)
        expect(state().reports).toBe(previous)
    })
    it("rejects generation without successful compatible analysis", () => {
        const response = { requestId: "generate", report: createGenerationFixture() }
        expect(state().applyGenerateResponse(response)).toBe(false)
        state().applyAnalyzeResponse({ ...createAnalyzeFixture(), status: "INVALID_SOURCE" })
        expect(state().applyGenerateResponse(response)).toBe(false)
    })
    it("invalidates previous execution and coverage on regeneration", () => {
        seedExecution()
        const generation = createGenerationFixture({ generationId: "new" })
        expect(state().applyGenerateResponse({ requestId: "generate", report: generation })).toBe(
            true,
        )
        expect(state().reports[id].generation).toBe(generation)
        expect(state().reports[id].execution).toBeUndefined()
        expect(state().reports[id].coverage).toBeUndefined()
    })
    it("stores a copy of the requested cases and removes coverage if absent on the next run", () => {
        const { generation, request, response } = seedExecution()
        expect(state().reports[id].execution?.requestedCases).toEqual(request.cases)
        expect(state().reports[id].execution?.requestedCases).not.toBe(request.cases)
        expect(state().reports[id].execution?.requestedCases[0]).not.toBe(request.cases[0])
        const next = createRunResponseFixture(request, generation)
        next.execution.executionId = "next"
        expect(state().applyRunResponse(request, next)).toBe(true)
        expect(state().reports[id].coverage).toBeUndefined()
        expect(state().reports[id].execution?.executionId).not.toBe(response.execution.executionId)
    })
    it("rejects stale library revisions and inconsistent execution results atomically", () => {
        const { request, response } = seedExecution()
        const previous = state().reports
        expect(
            state().applyRunResponse(
                { ...request, context: { ...request.context, libraryRevision: 10 } },
                response,
            ),
        ).toBe(false)
        expect(
            state().applyRunResponse(request, {
                ...response,
                execution: {
                    ...response.execution,
                    results: [{ ...response.execution.results[0], caseId: "unknown" }],
                },
            }),
        ).toBe(false)
        expect(state().reports).toBe(previous)
    })
    it("preserves tokens and increments the library revision during invalidation", () => {
        seedExecution()
        const tokens = state().reports[id].tokens
        state().invalidateLibraryDependentReports()
        expect(state().libraryRevision).toBe(1)
        expect(state().reports[id]).toEqual({ tokens })
        expect(state().analysisStatuses).toEqual({})
    })
    it("clears only the closed document analysis and status", () => {
        seedExecution()
        state().applyAnalyzeResponse(
            createAnalyzeFixture("other", createDocumentFixture({ id: "other" })),
        )
        state().clearDocumentAnalysis(id)
        expect(state().reports[id]).toBeUndefined()
        expect(state().analysisStatuses[id]).toBeUndefined()
        expect(state().analysisStatuses.other).toBe("SUCCESS")
    })
})
