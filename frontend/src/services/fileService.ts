import { useDocumentStore } from "@/stores/documentStore"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useGenerationStore } from "@/stores/generationStore"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { getDocumentModel, disposeDocumentModel } from "@/features/editor/monaco/monacoUtils"

import { findActiveDocument, isDocumentDirty } from "@/lib/documentUtils"
import { openFilePicker } from "@/lib/fileUtils"

import { notify } from "@/services/notificationService"

export function openSourceFiles() {
    openFilePicker({
        accept: ".test,.txt",
        multiple: true,
        onSelect: importSourceFiles,
    })
}

export async function importSourceFiles(files: File[]) {
    let importedCount = 0

    for (const file of files) {
        try {
            const content = await file.text()

            useDocumentStore.getState().openDocument(file.name, content)

            importedCount++
        } catch (error) {
            console.error("Unable to open file", error)

            notify.error("Unable to open file", file.name)
        }
    }

    if (importedCount > 0) {
        notify.success(
            importedCount === 1 ? "Document opened" : `${importedCount} documents opened`,
        )
    }
}

export function saveSourceDocument(id: string): boolean {
    const state = useDocumentStore.getState()

    const source = state.documents.find((document) => document.id === id)

    if (!source) {
        return false
    }

    try {
        const blob = new Blob([source.content], {
            type: "text/plain;charset=utf-8",
        })

        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")

        try {
            link.href = url
            link.download = source.name

            document.body.appendChild(link)
            link.click()
        } finally {
            link.remove()

            window.setTimeout(() => URL.revokeObjectURL(url), 1000)
        }

        state.markAsSaved(source.id, source.content)

        return true
    } catch (error) {
        console.error("Unable to export document", error)

        return false
    }
}

export function saveActiveDocument() {
    const state = useDocumentStore.getState()

    const source = findActiveDocument(state.documents, state.activeDocumentId)

    if (!source) {
        return
    }

    if (!saveSourceDocument(source.id)) {
        notify.error("Unable to export document", source.name)

        return
    }

    notify.success("Download started", source.name)
}

export function closeSourceDocument(id: string) {
    const state = useDocumentStore.getState()

    const source = state.documents.find((document) => document.id === id)

    if (!source || state.pendingCloseDocumentId) {
        return
    }

    if (isDocumentDirty(source)) {
        state.setPendingCloseDocument(id)

        return
    }

    discardAndCloseDocument(id)
}

export function discardAndCloseDocument(id: string) {
    const state = useDocumentStore.getState()

    const source = state.documents.find((document) => document.id === id)

    if (!source) {
        return
    }

    const model = getDocumentModel(source)

    state.closeDocument(id)

    useAnalysisStore.getState().clearDocumentAnalysis(id)

    // Elimina anche i riferimenti ai risultati del documento chiuso.
    useGenerationStore.getState().clearDocumentSelection(id)
    useViewerPreferencesStore.getState().clearExecutionInspection(id)

    if (state.pendingCloseDocumentId === id) {
        state.setPendingCloseDocument(null)
    }

    disposeDocumentModel(model)
}

export function saveAndCloseDocument(id: string): boolean {
    const source = useDocumentStore.getState().documents.find((document) => document.id === id)

    if (!source || !saveSourceDocument(id)) {
        return false
    }

    discardAndCloseDocument(id)

    notify.success("Download started", source.name)

    return true
}
