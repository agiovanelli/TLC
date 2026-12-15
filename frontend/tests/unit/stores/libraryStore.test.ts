import { beforeEach, describe, expect, it } from "vitest"
import { useLibraryStore } from "@/stores/libraryStore"
import { createLibraryFixture } from "../../fixtures/compilerFixture"
import type { LibraryAnalysisResult } from "@/types/library"
const state = useLibraryStore.getState
const ready = (libraryId: string): LibraryAnalysisResult => ({
    libraryId,
    status: "READY",
    diagnostics: [],
})
const failed = (libraryId: string): LibraryAnalysisResult => ({
    libraryId,
    status: "ERROR",
    diagnostics: [{ code: "JAR", severity: "error", message: "Invalid archive" }],
})
describe("libraryStore", () => {
    beforeEach(() => {
        useLibraryStore.setState(useLibraryStore.getInitialState(), true)
        state().addLibrary(createLibraryFixture("a"))
        state().addLibrary(createLibraryFixture("b"))
    })
    it("accepts a complete mixed result only while loading", () => {
        expect(state().applyLibraryAnalysisResults([ready("a"), failed("b")])).toBe(false)
        state().startLibraryAnalysis()
        expect(state().libraries.map((library) => library.status)).toEqual(["LOADING", "LOADING"])
        expect(state().applyLibraryAnalysisResults([failed("b"), ready("a")])).toBe(true)
        expect(state().libraries.map((library) => library.status)).toEqual(["READY", "ERROR"])
        expect(state().libraries[1].diagnostics).toEqual(failed("b").diagnostics)
    })
    it("rejects incomplete or duplicate results without partial updates", () => {
        state().startLibraryAnalysis()
        const previous = state().libraries
        expect(state().applyLibraryAnalysisResults([ready("a")])).toBe(false)
        expect(state().applyLibraryAnalysisResults([ready("a"), ready("a")])).toBe(false)
        expect(state().applyLibraryAnalysisResults([ready("a"), ready("unknown")])).toBe(false)
        expect(state().libraries).toBe(previous)
    })
    it("rejects inconsistent error diagnostics", () => {
        state().startLibraryAnalysis()
        expect(
            state().applyLibraryAnalysisResults([ready("a"), { ...failed("b"), diagnostics: [] }]),
        ).toBe(false)
        expect(
            state().applyLibraryAnalysisResults([ready("a"), { ...failed("b"), status: "READY" }]),
        ).toBe(false)
        expect(state().libraries[0].status).toBe("LOADING")
    })
    it("resets statuses and diagnostics without removing imported files", () => {
        state().startLibraryAnalysis()
        state().applyLibraryAnalysisResults([ready("a"), failed("b")])
        const file = state().libraries[1].file
        state().resetLibraryAnalysis()
        expect(state().libraries.map((library) => library.status)).toEqual(["PENDING", "PENDING"])
        expect(state().libraries[1].diagnostics).toEqual([])
        expect(state().libraries[1].file).toBe(file)
    })
})
