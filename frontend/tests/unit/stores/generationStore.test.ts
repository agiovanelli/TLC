import { beforeEach, describe, expect, it } from "vitest"
import { useGenerationStore } from "@/stores/generationStore"
import { getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"
const state = useGenerationStore.getState
const key = getGeneratedCaseKey("test-1", "case-1")
describe("generationStore", () => {
    beforeEach(() => useGenerationStore.setState(useGenerationStore.getInitialState(), true))
    it("rejects nonpositive, fractional and unsafe limits without losing configuration", () => {
        state().updateConfiguration({ strategy: "BRANCH", maxCasesPerTest: 10 })
        for (const limit of [0, -1, 1.5, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1]) {
            state().updateConfiguration({ maxCasesPerTest: limit })
            expect(state().configuration).toEqual({ strategy: "BRANCH", maxCasesPerTest: 10 })
        }
    })
    it("deduplicates exclusions and restores selected cases", () => {
        state().setCasesSelected("doc", "gen", [key, key], false)
        expect(state().selections.doc.excludedCaseKeys).toEqual([key])
        state().setCasesSelected("doc", "gen", [key], true)
        expect(state().selections.doc.excludedCaseKeys).toEqual([])
    })
    it("does not reuse exclusions across generations or documents", () => {
        state().setCasesSelected("doc", "old", [key], false)
        state().setCasesSelected("other", "old", [key], false)
        state().setCasesSelected("doc", "new", [], false)
        expect(state().selections.doc).toEqual({ generationId: "new", excludedCaseKeys: [] })
        expect(state().selections.other.excludedCaseKeys).toEqual([key])
        state().clearDocumentSelection("doc")
        expect(state().selections.doc).toBeUndefined()
        expect(state().selections.other.excludedCaseKeys).toEqual([key])
    })
})
