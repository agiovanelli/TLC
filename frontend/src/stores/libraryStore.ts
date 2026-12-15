import { create } from "zustand"

import type { JarLibrary, LibraryImportError, LibraryAnalysisResult } from "@/types/library"

// Gestisce le librerie importate e gli esiti della loro analisi.
interface LibraryState {
    libraries: JarLibrary[]

    importErrors: LibraryImportError[]

    pendingRemoveLibraryId: string | null

    addLibrary: (library: JarLibrary) => void

    removeLibrary: (id: string) => void

    setImportErrors: (errors: LibraryImportError[]) => void

    clearImportErrors: () => void

    setPendingRemoveLibrary: (id: string | null) => void

    // La discovery aggiorna tutte le librerie come un unico insieme.
    startLibraryAnalysis: () => void

    applyLibraryAnalysisResults: (results: readonly LibraryAnalysisResult[]) => boolean

    // Un cambio di contesto richiede una nuova discovery.
    resetLibraryAnalysis: () => void
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
    libraries: [],

    importErrors: [],

    pendingRemoveLibraryId: null,

    addLibrary: (library) =>
        set((state) => ({
            libraries: [...state.libraries, library],
        })),

    removeLibrary: (id) =>
        set((state) => ({
            libraries: state.libraries.filter((library) => library.id !== id),

            pendingRemoveLibraryId:
                state.pendingRemoveLibraryId === id ? null : state.pendingRemoveLibraryId,
        })),

    setImportErrors: (errors) =>
        set({
            importErrors: errors,
        }),

    clearImportErrors: () =>
        set({
            importErrors: [],
        }),

    setPendingRemoveLibrary: (id) =>
        set({
            pendingRemoveLibraryId: id,
        }),

    startLibraryAnalysis: () =>
        set((state) => ({
            libraries: state.libraries.map((library) => ({
                ...library,

                status: "LOADING",

                diagnostics: [],
            })),
        })),

    // Valida tutti gli esiti prima di aggiornare lo stato delle librerie.
    applyLibraryAnalysisResults: (results) => {
        const libraries = get().libraries

        if (libraries.length === 0 || results.length !== libraries.length) {
            return false
        }

        if (libraries.some((library) => library.status !== "LOADING")) {
            return false
        }

        const resultsById = new Map(results.map((result) => [result.libraryId, result]))

        if (resultsById.size !== results.length) {
            return false
        }

        for (const library of libraries) {
            const result = resultsById.get(library.id)

            if (!result) {
                return false
            }

            const hasErrors = result.diagnostics.some(
                (diagnostic) => diagnostic.severity === "error",
            )

            if (result.status !== "READY" && result.status !== "ERROR") {
                return false
            }

            if (result.status === "READY" && hasErrors) {
                return false
            }

            if (result.status === "ERROR" && !hasErrors) {
                return false
            }
        }

        set((state) => ({
            libraries: state.libraries.map((library) => {
                const result = resultsById.get(library.id)

                if (!result) {
                    return library
                }

                return {
                    ...library,

                    status: result.status,

                    diagnostics: [...result.diagnostics],
                }
            }),
        }))

        return true
    },

    resetLibraryAnalysis: () =>
        set((state) => ({
            libraries: state.libraries.map((library) => ({
                ...library,

                status: "PENDING",

                diagnostics: [],
            })),
        })),
}))
