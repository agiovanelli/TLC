import { beforeEach, describe, expect, it } from "vitest"
import { useFunctionStore } from "@/stores/functionStore"
import { useLibraryStore } from "@/stores/libraryStore"
import { getClassNodeId, getLibraryNodeId } from "@/features/functions/utils/functionUtils"
import { createFunctionFixture, createLibraryFixture } from "../../fixtures/compilerFixture"
describe("functionStore", () => {
    beforeEach(() => {
        useFunctionStore.setState(useFunctionStore.getInitialState(), true)
        useLibraryStore.setState(useLibraryStore.getInitialState(), true)
    })
    it("prunes obsolete selections and class nodes while retaining valid library nodes", () => {
        const library = createLibraryFixture()
        useLibraryStore.getState().addLibrary(library)
        const fn = createFunctionFixture()
        const state = useFunctionStore.getState
        state().setFunctions([fn])
        state().setSelectedFunction(fn.id)
        const libraryNode = getLibraryNodeId(library.id)
        state().expandNodes([libraryNode, getClassNodeId(library.id, fn.className), "unknown"])
        state().setFunctions([])
        expect(state().selectedFunctionId).toBe(null)
        expect(state().expandedNodes).toEqual([libraryNode])
    })
})
