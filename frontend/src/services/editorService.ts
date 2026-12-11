import { monaco } from "@/features/editor/monaco/monacoSetup"

import { getDocumentModel } from "@/features/editor/monaco/monacoUtils"

import { useDocumentStore } from "@/stores/documentStore"

import { findActiveDocument } from "@/lib/documentUtils"

import type { SourceRange } from "@/types/source"

// --------------------------------------------
// Get active editor
// --------------------------------------------

export function getActiveEditor() {
    const state = useDocumentStore.getState()

    const source = findActiveDocument(state.documents, state.activeDocumentId)

    if (!source) {
        return null
    }

    const model = getDocumentModel(source)

    if (!model) {
        return null
    }

    return monaco.editor.getEditors().find((editor) => editor.getModel() === model) ?? null
}

// --------------------------------------------
// Insert text at current cursor position
// --------------------------------------------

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

// --------------------------------------------
// Navigate to source range
// --------------------------------------------

export function revealSourceRange(range: SourceRange): boolean {
    const editor = getActiveEditor()
    const model = editor?.getModel()

    if (!editor || !model) {
        return false
    }

    const validatedRange = model.validateRange({
        startLineNumber: range.start.line,
        startColumn: range.start.column,
        endLineNumber: range.end.line,
        endColumn: range.end.column,
    })

    editor.setSelection(validatedRange)
    editor.revealRangeInCenter(validatedRange)
    editor.focus()

    return true
}
