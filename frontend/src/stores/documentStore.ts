import { create } from "zustand"

import type { SourceDocument } from "@/types/document"
import type { SourcePosition } from "@/types/source"

// Gestisce i documenti aperti; i modelli Monaco sono gestiti separatamente.
interface DocumentState {
    documents: SourceDocument[]
    activeDocumentId: string | null
    cursorPosition: SourcePosition

    pendingCloseDocumentId: string | null

    setPendingCloseDocument: (id: string | null) => void

    createDocument: () => void

    openDocument: (name: string, content: string) => void

    closeDocument: (id: string) => void

    setActiveDocument: (id: string) => void

    updateDocument: (id: string, content: string) => void

    markAsSaved: (id: string, content: string) => void

    setCursorPosition: (position: SourcePosition) => void
}

export const useDocumentStore = create<DocumentState>((set) => ({
    documents: [],
    activeDocumentId: null,
    pendingCloseDocumentId: null,

    cursorPosition: {
        line: 1,
        column: 1,
    },

    createDocument: () =>
        set((state) => {
            let index = 1

            while (state.documents.some((document) => document.name === `untitled-${index}.test`)) {
                index++
            }

            const document: SourceDocument = {
                id: crypto.randomUUID(),
                name: `untitled-${index}.test`,
                content: "",
                savedContent: null,
            }

            return {
                documents: [...state.documents, document],
                activeDocumentId: document.id,
                cursorPosition: { line: 1, column: 1 },
            }
        }),

    openDocument: (name, content) =>
        set((state) => {
            const document: SourceDocument = {
                id: crypto.randomUUID(),
                name,
                content,
                savedContent: content,
            }

            return {
                documents: [...state.documents, document],
                activeDocumentId: document.id,
                cursorPosition: { line: 1, column: 1 },
            }
        }),

    // Alla chiusura del documento attivo seleziona una scheda adiacente.
    closeDocument: (id) =>
        set((state) => {
            const index = state.documents.findIndex((document) => document.id === id)

            const documents = state.documents.filter((document) => document.id !== id)

            const isActive = state.activeDocumentId === id

            return {
                documents,

                activeDocumentId: isActive
                    ? (documents[index - 1]?.id ?? documents[index]?.id ?? null)
                    : state.activeDocumentId,
            }
        }),

    setActiveDocument: (id) =>
        set((state) =>
            state.activeDocumentId === id || !state.documents.some((document) => document.id === id)
                ? state
                : { activeDocumentId: id },
        ),

    // Evita notifiche agli osservatori quando il contenuto non cambia.
    updateDocument: (id, content) =>
        set((state) => {
            const document = state.documents.find((item) => item.id === id)

            if (!document || document.content === content) {
                return state
            }

            return {
                documents: state.documents.map((item) =>
                    item.id === id ? { ...item, content } : item,
                ),
            }
        }),

    // Memorizza il contenuto esportato per riconoscere le modifiche successive.
    markAsSaved: (id, content) =>
        set((state) => ({
            documents: state.documents.map((document) =>
                document.id === id ? { ...document, savedContent: content } : document,
            ),
        })),

    setCursorPosition: (position) =>
        set((state) =>
            state.cursorPosition.line === position.line &&
            state.cursorPosition.column === position.column
                ? state
                : { cursorPosition: position },
        ),

    setPendingCloseDocument: (id) =>
        set({
            pendingCloseDocumentId: id,
        }),
}))
