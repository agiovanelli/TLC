import { beforeEach, describe, expect, it } from "vitest"
import { useDocumentStore } from "@/stores/documentStore"
import { isDocumentDirty } from "@/lib/documentUtils"
const state = useDocumentStore.getState
describe("documentStore", () => {
    beforeEach(() => useDocumentStore.setState(useDocumentStore.getInitialState(), true))
    it("creates unique untitled names and selects the adjacent document on close", () => {
        state().createDocument()
        state().createDocument()
        const [first, second] = state().documents
        expect(first.name).not.toBe(second.name)
        expect(state().activeDocumentId).toBe(second.id)
        state().closeDocument(second.id)
        expect(state().activeDocumentId).toBe(first.id)
        state().closeDocument(first.id)
        expect(state().activeDocumentId).toBe(null)
    })
    it("tracks saved content separately from edited content", () => {
        state().openDocument("example.test", "original")
        const id = state().documents[0].id
        expect(isDocumentDirty(state().documents[0])).toBe(false)
        state().updateDocument(id, "edited")
        expect(isDocumentDirty(state().documents[0])).toBe(true)
        state().markAsSaved(id, "edited")
        expect(isDocumentDirty(state().documents[0])).toBe(false)
    })
    it("does not notify observers for unchanged content or invalid selection", () => {
        state().openDocument("example.test", "original")
        const previous = state()
        state().updateDocument(previous.documents[0].id, "original")
        state().setActiveDocument("unknown")
        state().setCursorPosition({ line: 1, column: 1 })
        expect(state()).toBe(previous)
    })
})
