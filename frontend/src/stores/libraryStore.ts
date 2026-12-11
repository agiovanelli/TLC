import { create } from "zustand"

import type {
    JarLibrary,
    LibraryImportError,
} from "@/types/library"

interface LibraryState {

    libraries: JarLibrary[]

    importErrors: LibraryImportError[]

    pendingRemoveLibraryId: string | null

    addLibrary: (library: JarLibrary) => void

    removeLibrary: (id: string) => void

    setImportErrors: (
        errors: LibraryImportError[]
    ) => void

    clearImportErrors: () => void

    setPendingRemoveLibrary: (
        id: string | null
    ) => void
}

export const useLibraryStore = create<LibraryState>((set) => ({

    libraries: [],

    importErrors: [],

    pendingRemoveLibraryId: null,

    addLibrary: (library) =>

        set((state) => ({
            libraries: [
                ...state.libraries,
                library,
            ],
        })),

    removeLibrary: (id) =>

        set((state) => ({
            libraries: state.libraries.filter(
                (library) => library.id !== id
            ),

            pendingRemoveLibraryId:
                state.pendingRemoveLibraryId === id
                    ? null
                    : state.pendingRemoveLibraryId,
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
}))