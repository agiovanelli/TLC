import { useLibraryStore } from "@/stores/libraryStore"
import { useFunctionStore } from "@/stores/functionStore"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useGenerationStore } from "@/stores/generationStore"

import { openFilePicker } from "@/lib/fileUtils"

import type { JarLibrary, LibraryImportError } from "@/types/library"

// --------------------------------------------
// Invalidate library-dependent state
// --------------------------------------------

function invalidateLibraryDependentState() {
    useAnalysisStore.getState().invalidateLibraryDependentReports()

    useGenerationStore.getState().clearSelections()
}

// --------------------------------------------
// Import libraries
// --------------------------------------------

export function importLibraries(files: FileList | File[]) {
    const errors: LibraryImportError[] = []

    let hasImportedLibraries = false

    for (const file of Array.from(files)) {
        const state = useLibraryStore.getState()

        // Validate file extension.
        if (!file.name.toLowerCase().endsWith(".jar")) {
            errors.push({
                fileName: file.name,
                message: "Only JAR files are supported.",
            })

            continue
        }

        // Reject empty files.
        if (file.size === 0) {
            errors.push({
                fileName: file.name,
                message: "The selected file is empty.",
            })

            continue
        }

        // Prevent duplicate library names.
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

export function openLibraryFiles() {
    openFilePicker({
        accept: ".jar",
        multiple: true,
        onSelect: importLibraries,
    })
}

// --------------------------------------------
// Request library removal
// --------------------------------------------

export function requestLibraryRemoval(id: string) {
    const state = useLibraryStore.getState()

    const exists = state.libraries.some((library) => library.id === id)

    if (exists) {
        state.setPendingRemoveLibrary(id)
    }
}

// --------------------------------------------
// Confirm library removal
// --------------------------------------------

export function confirmLibraryRemoval() {
    const state = useLibraryStore.getState()

    const libraryId = state.pendingRemoveLibraryId

    if (!libraryId) {
        return
    }

    useFunctionStore.getState().removeLibraryFunctions(libraryId)

    state.removeLibrary(libraryId)

    invalidateLibraryDependentState()
}
