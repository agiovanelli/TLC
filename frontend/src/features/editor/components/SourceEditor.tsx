// Coordina il modello Monaco con il documento attivo e sincronizza il cursore.
import { LoadingState } from "@/components/common/LoadingState"

import Editor from "@monaco-editor/react"

import "../monaco/monacoSetup"

import type { BeforeMount, OnMount } from "@monaco-editor/react"

import { LANGUAGE_ID, registerLanguage } from "../monaco/monacoLanguage"
import { registerLanguageCompletion } from "../monaco/monacoCompletion"

import { DARK_EDITOR_THEME, LIGHT_EDITOR_THEME, registerEditorThemes } from "../monaco/monacoTheme"

import { getDocumentPath, getModelDocumentId } from "../monaco/monacoUtils"

import { MONACO_EDITOR_OPTIONS } from "../monaco/monacoOptions"

import { useDocumentStore } from "@/stores/documentStore"

import { useTheme } from "@/hooks/useTheme"
import { useActiveDocument } from "@/hooks/useActiveDocument"
import { useDiagnosticMarkers } from "@/hooks/useDiagnosticMarkers"

import { saveActiveDocument } from "@/services/fileService"

const handleBeforeMount: BeforeMount = (monaco) => {
    registerLanguage(monaco)
    registerLanguageCompletion(monaco)
    registerEditorThemes(monaco)
}

const handleMount: OnMount = (editor, monaco) => {
    let disposed = false

    function synchronizeCursor() {
        if (disposed) {
            return
        }

        const model = editor.getModel()
        const position = editor.getPosition()

        if (!model || !position) {
            return
        }

        const state = useDocumentStore.getState()
        const documentId = getModelDocumentId(model)

        if (documentId !== state.activeDocumentId) {
            return
        }

        if (
            state.cursorPosition.line === position.lineNumber &&
            state.cursorPosition.column === position.column
        ) {
            return
        }

        state.setCursorPosition({
            line: position.lineNumber,
            column: position.column,
        })
    }

    const cursorListener = editor.onDidChangeCursorPosition(synchronizeCursor)

    const modelListener = editor.onDidChangeModel(() => {
        queueMicrotask(synchronizeCursor)
    })

    editor.onDidDispose(() => {
        disposed = true

        cursorListener.dispose()
        modelListener.dispose()
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, saveActiveDocument)

    synchronizeCursor()
    editor.focus()
}

export function SourceEditor() {
    useDiagnosticMarkers()

    const activeDocument = useActiveDocument()

    const updateDocument = useDocumentStore((state) => state.updateDocument)

    const { resolvedTheme } = useTheme()

    if (!activeDocument) {
        return null
    }

    return (
        <div className="h-full min-h-0 w-full min-w-0">
            <Editor
                height="100%"
                width="100%"
                path={getDocumentPath(activeDocument)}
                language={LANGUAGE_ID}
                value={activeDocument.content}
                theme={resolvedTheme === "dark" ? DARK_EDITOR_THEME : LIGHT_EDITOR_THEME}
                beforeMount={handleBeforeMount}
                onMount={handleMount}
                saveViewState
                keepCurrentModel
                onChange={(value) => {
                    updateDocument(activeDocument.id, value ?? "")
                }}
                loading={
                    <LoadingState
                        message="Loading editor..."
                        className="h-full bg-workspace text-sm"
                    />
                }
                options={MONACO_EDITOR_OPTIONS}
            />
        </div>
    )
}
