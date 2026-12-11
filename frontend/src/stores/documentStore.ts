import { create } from "zustand"

import type {
    SourceDocument,
    CursorPosition,
} from "@/types/document"

interface DocumentState {

    documents: SourceDocument[]
    activeDocumentId: string | null
    cursorPosition: CursorPosition

    pendingCloseDocumentId: string | null

    setPendingCloseDocument: (
        id: string | null
    ) => void

    createDocument: () => void

    openDocument: (
        name: string,
        content: string
    ) => void

    closeDocument: (id: string) => void

    setActiveDocument: (id: string) => void

    updateDocument: (
        id: string,
        content: string
    ) => void

    markAsSaved: (
        id: string,
        content: string
    ) => void

    setCursorPosition: (
        position: CursorPosition
    ) => void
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

            while (
                state.documents.some(
                    (document) =>
                        document.name === `untitled-${index}.test`
                )
            ) {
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

    closeDocument: (id) =>

        set((state) => {

            const index = state.documents.findIndex(
                (document) => document.id === id
            )

            const documents = state.documents.filter(
                (document) => document.id !== id
            )

            const isActive = state.activeDocumentId === id

            return {
                documents,

                activeDocumentId: isActive
                    ? (
                        documents[index - 1]?.id ??
                        documents[index]?.id ??
                        null
                    )
                    : state.activeDocumentId,
            }
        }),

    setActiveDocument: (id) =>

        set({
            activeDocumentId: id,
        }),

    updateDocument: (id, content) =>

        set((state) => ({
            documents: state.documents.map((document) =>
                document.id === id
                    ? { ...document, content }
                    : document
            ),
        })),

    markAsSaved: (id, content) =>

        set((state) => ({
            documents: state.documents.map((document) =>
                document.id === id
                    ? { ...document, savedContent: content }
                    : document
            ),
        })),

    setCursorPosition: (position) =>

        set({
            cursorPosition: position,
        }),

    setPendingCloseDocument: (id) =>

    set({
        pendingCloseDocumentId: id,
    }),
}))