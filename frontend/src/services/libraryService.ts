import { useLibraryStore } from "@/stores/libraryStore"

import { openFilePicker } from "@/lib/fileUtils"

import { invalidateLibraryDependentState } from "@/services/libraryStateService"

import type { JarLibrary, LibraryImportError } from "@/types/library"

// --------------------------------------------
// Import libraries
// --------------------------------------------

export function importLibraries(files: FileList | File[]): void {
    const errors: LibraryImportError[] = []

    let hasImportedLibraries = false

    for (const file of Array.from(files)) {
        const state = useLibraryStore.getState()

        if (!file.name.toLowerCase().endsWith(".jar")) {
            errors.push({
                fileName: file.name,
                message: "Only JAR files are supported.",
            })

            continue
        }

        if (file.size === 0) {
            errors.push({
                fileName: file.name,
                message: "The selected file is empty.",
            })

            continue
        }

        const alreadyImported = state.libraries.some(
            (library) => library.name.toLowerCase() === file.name.toLowerCase(),
        )

        if (alreadyImported) {
            errors.push({
                fileName: file.name,
                message: "A library with this name is already imported.",
            })

            continue
        }

        const library: JarLibrary = {
            id: crypto.randomUUID(),

            name: file.name,

            size: file.size,

            importedAt: Date.now(),

            file,

            status: "PENDING",

            diagnostics: [],
        }

        state.addLibrary(library)

        hasImportedLibraries = true
    }

    if (hasImportedLibraries) {
        invalidateLibraryDependentState()
    }

    useLibraryStore.getState().setImportErrors(errors)
}

// --------------------------------------------
// Open file picker
// --------------------------------------------

export function openLibraryFiles(): void {
    openFilePicker({
        accept: ".jar",

        multiple: true,

        onSelect: importLibraries,
    })
}

// --------------------------------------------
// Request library removal
// --------------------------------------------

export function requestLibraryRemoval(id: string): void {
    const state = useLibraryStore.getState()

    const exists = state.libraries.some((library) => library.id === id)

    if (exists) {
        state.setPendingRemoveLibrary(id)
    }
}

// --------------------------------------------
// Confirm library removal
// --------------------------------------------

export function confirmLibraryRemoval(): void {
    const state = useLibraryStore.getState()

    const libraryId = state.pendingRemoveLibraryId

    if (!libraryId) {
        return
    }

    const exists = state.libraries.some((library) => library.id === libraryId)

    if (!exists) {
        state.setPendingRemoveLibrary(null)

        return
    }

    state.removeLibrary(libraryId)

    invalidateLibraryDependentState()
}
