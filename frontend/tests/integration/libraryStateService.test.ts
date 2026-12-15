import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { invalidateLibraryDependentState } from "@/services/libraryStateService"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useGenerationStore } from "@/stores/generationStore"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"
import { createDocumentFixture } from "../fixtures/documentFixture"
import { resetStores } from "../helpers/resetStores"

describe("invalidateLibraryDependentState", () => {
    beforeEach(resetStores)
    afterEach(resetStores)

    it("invalidates dependent reports and selections while preserving tokens", () => {
        const document = createDocumentFixture()
        const source = { documentId: document.id, sourceContent: document.content }
        const tokens = { ...source, tokens: [] }

        expect(
            useAnalysisStore.getState().applyAnalyzeResponse({
                requestId: "analysis-1",
                status: "SUCCESS",
                reports: {
                    diagnostics: { ...source, diagnostics: [] },
                    tokens,
                },
            }),
        ).toBe(true)

        useGenerationStore.getState().setCasesSelected(document.id, "generation-1", ["case"], false)
        useViewerPreferencesStore.getState().setExecutionInspection({
            documentId: document.id,
            generationId: "generation-1",
            executionId: "execution-1",
            testId: "test-1",
            caseId: "case-1",
        })
        const revision = useAnalysisStore.getState().libraryRevision

        // Esegue il servizio reale e verifica gli effetti coordinati sugli store.
        invalidateLibraryDependentState()

        const analysis = useAnalysisStore.getState()
        expect(analysis.libraryRevision).toBe(revision + 1)
        expect(analysis.reports[document.id]).toEqual({ tokens })
        expect(analysis.analysisStatuses[document.id]).toBeUndefined()
        expect(useGenerationStore.getState().selections).toEqual({})
        expect(useViewerPreferencesStore.getState().executionInspection).toBeNull()
    })
})
