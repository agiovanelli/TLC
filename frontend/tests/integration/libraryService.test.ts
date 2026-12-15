import { beforeEach, describe, expect, it } from "vitest"
import {
    importLibraries,
    requestLibraryRemoval,
    confirmLibraryRemoval,
} from "@/services/libraryService"
import { useLibraryStore } from "@/stores/libraryStore"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useCompilerClientStore } from "@/stores/compilerClientStore"
import { useFunctionStore } from "@/stores/functionStore"
import { createAnalyzeFixture, createFunctionFixture } from "../fixtures/compilerFixture"
import { createCompilerClientDouble } from "../helpers/compilerClientDouble"
import { resetStores } from "../helpers/resetStores"
describe("library lifecycle integration", () => {
    beforeEach(resetStores)
    it("imports valid archives, rejects duplicates and invalid files, and invalidates once", () => {
        importLibraries([
            new File(["jar"], "a.jar"),
            new File(["jar"], "A.JAR"),
            new File([], "empty.jar"),
            new File(["txt"], "file.txt"),
            new File(["jar"], "b.jar"),
        ])
        expect(useLibraryStore.getState().libraries.map((library) => library.name)).toEqual([
            "a.jar",
            "b.jar",
        ])
        expect(useLibraryStore.getState().importErrors).toHaveLength(3)
        expect(useAnalysisStore.getState().libraryRevision).toBe(1)
        importLibraries([new File(["jar"], "A.JAR")])
        expect(useAnalysisStore.getState().libraryRevision).toBe(1)
    })
    it("removes a confirmed library and invalidates reports and functions", () => {
        importLibraries([new File(["jar"], "a.jar")])
        const library = useLibraryStore.getState().libraries[0]
        useFunctionStore.getState().setFunctions([createFunctionFixture(library.id)])
        const response = createAnalyzeFixture()
        useAnalysisStore.getState().applyAnalyzeResponse(response)
        requestLibraryRemoval(library.id)
        confirmLibraryRemoval()
        expect(useLibraryStore.getState().libraries).toEqual([])
        expect(useLibraryStore.getState().pendingRemoveLibraryId).toBe(null)
        expect(useFunctionStore.getState().functions).toEqual([])
        expect(
            useAnalysisStore.getState().reports[response.reports.diagnostics.documentId],
        ).toEqual({ tokens: response.reports.tokens })
    })
    it("invalidates when the client changes but not when the same client is assigned again", () => {
        const client = createCompilerClientDouble()
        useCompilerClientStore.getState().setClient(client)
        const revision = useAnalysisStore.getState().libraryRevision
        const response = createAnalyzeFixture()
        useAnalysisStore.getState().applyAnalyzeResponse(response)
        useCompilerClientStore.getState().setClient(client)
        expect(useAnalysisStore.getState().libraryRevision).toBe(revision)
        expect(
            useAnalysisStore.getState().analysisStatuses[response.reports.diagnostics.documentId],
        ).toBe("SUCCESS")
        useCompilerClientStore.getState().clearClient()
        expect(useAnalysisStore.getState().libraryRevision).toBe(revision + 1)
        expect(useAnalysisStore.getState().analysisStatuses).toEqual({})
    })
})
