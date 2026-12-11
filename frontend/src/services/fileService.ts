import { useDocumentStore } from "@/stores/documentStore"
import { useDiagnosticStore } from "@/stores/diagnosticStore"
import { useTokenStore } from "@/stores/tokenStore"
import { useSymbolStore } from "@/stores/symbolStore"

import { monaco } from
    "@/features/editor/monaco/monacoSetup"


// --------------------------------------------
// Open files
// --------------------------------------------

export function openSourceFiles() {

    const input = document.createElement("input")

    input.type = "file"
    input.accept = ".test,.txt"
    input.multiple = true

    input.onchange = async () => {

        const files = Array.from(input.files ?? [])

        for (const file of files) {

            try {

                const content = await file.text()

                useDocumentStore.getState().openDocument(
                    file.name,
                    content
                )

            } catch {

                window.alert(`Unable to open ${file.name}`)
            }
        }
    }

    input.click()
}


// --------------------------------------------
// Save a specific document
// --------------------------------------------

export function saveSourceDocument(id: string): boolean {

    const state = useDocumentStore.getState()

    const source = state.documents.find(
        (document) => document.id === id
    )

    if (!source) {
        return false
    }

    try {

        const blob = new Blob(
            [source.content],
            {
                type: "text/plain;charset=utf-8",
            }
        )

        const url = URL.createObjectURL(blob)

        const link = document.createElement("a")

        try {

            link.href = url
            link.download = source.name

            document.body.appendChild(link)

            link.click()

        } finally {

            link.remove()

            window.setTimeout(
                () => URL.revokeObjectURL(url),
                1000
            )
        }

        state.markAsSaved(
            source.id,
            source.content
        )

        return true

    } catch (error) {

        console.error("Unable to export document", error)

        return false
    }
}


// --------------------------------------------
// Save active document
// --------------------------------------------

export function saveActiveDocument() {

    const { activeDocumentId } =
        useDocumentStore.getState()

    if (!activeDocumentId) {
        return
    }

    if (!saveSourceDocument(activeDocumentId)) {

        window.alert("Unable to export the document.")
    }
}


// --------------------------------------------
// Request document closure
// --------------------------------------------

export function closeSourceDocument(id: string) {

    const state = useDocumentStore.getState()

    const source = state.documents.find(
        (document) => document.id === id
    )

    if (!source || state.pendingCloseDocumentId) {
        return
    }

    const isDirty =
        source.content !== source.savedContent

    if (isDirty) {

        state.setPendingCloseDocument(id)

        return
    }

    discardAndCloseDocument(id)
}


// --------------------------------------------
// Close document
// --------------------------------------------

export function discardAndCloseDocument(id: string) {

    const state = useDocumentStore.getState()

    const source = state.documents.find(
        (document) => document.id === id
    )

    if (!source) {
        return
    }

    const uri = monaco.Uri.parse(
        `inmemory://workspace/${id}/${encodeURIComponent(source.name)}`
    )

    const model = monaco.editor.getModel(uri)

    state.closeDocument(id)

    // Clear associated analysis reports.

    useDiagnosticStore.getState().clearReport(id)

    useTokenStore.getState().clearReport(id)

    useSymbolStore.getState().clearReport(id)

    // Close pending confirmation dialog.

    if (state.pendingCloseDocumentId === id) {

        state.setPendingCloseDocument(null)
    }

    // Dispose the Monaco model.

    if (!model || model.isDisposed()) {
        return
    }

    if (!model.isAttachedToEditor()) {

        model.dispose()

        return
    }

    const listener = model.onDidChangeAttached(() => {

        if (!model.isAttachedToEditor()) {

            listener.dispose()

            queueMicrotask(() => {

                if (
                    !model.isDisposed() &&
                    !model.isAttachedToEditor()
                ) {
                    model.dispose()
                }
            })
        }
    })
}


// --------------------------------------------
// Save and close document
// --------------------------------------------

export function saveAndCloseDocument(
    id: string
): boolean {

    if (!saveSourceDocument(id)) {
        return false
    }

    discardAndCloseDocument(id)

    return true
}