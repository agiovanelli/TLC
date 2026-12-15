// Coordina la navigazione verso il sorgente senza inizializzare Monaco in anticipo.
import { getMonacoRuntime } from "@/features/editor/monaco/monacoRuntime"

import { getDocumentModel, validateSourceRange } from "@/features/editor/monaco/monacoUtils"

import { useDocumentStore } from "@/stores/documentStore"

import { findActiveDocument } from "@/lib/documentUtils"

import type { SourceRange } from "@/types/source"

export function getActiveEditor() {
    const monaco = getMonacoRuntime()

    if (!monaco) {
        return null
    }

    const state = useDocumentStore.getState()

    const source = findActiveDocument(state.documents, state.activeDocumentId)

    if (!source) {
        return null
    }

    const model = getDocumentModel(source)

    if (!model || model.isDisposed()) {
        return null
    }

    return monaco.editor.getEditors().find((editor) => editor.getModel() === model) ?? null
}

export function insertTextAtCursor(text: string): boolean {
    const editor = getActiveEditor()

    if (!editor) {
        return false
    }

    const selection = editor.getSelection()

    if (!selection) {
        return false
    }

    editor.pushUndoStop()

    const success = editor.executeEdits("workspace", [
        {
            range: selection,
            text,
            forceMoveMarkers: true,
        },
    ])

    editor.pushUndoStop()

    if (success) {
        editor.focus()
    }

    return success
}

export function revealSourceRange(range: SourceRange): boolean {
    const editor = getActiveEditor()
    const model = editor?.getModel()

    if (!editor || !model || model.isDisposed()) {
        return false
    }

    const state = useDocumentStore.getState()

    const source = findActiveDocument(state.documents, state.activeDocumentId)

    if (!source || model.getValue() !== source.content) {
        return false
    }

    const validatedRange = validateSourceRange(model, range)

    editor.setSelection(validatedRange)
    editor.revealRangeInCenter(validatedRange)
    editor.focus()

    return true
}
