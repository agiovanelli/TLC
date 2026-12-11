import Editor from "@monaco-editor/react"

import type {
    BeforeMount,
    OnMount,
} from "@monaco-editor/react"

import {
    LANGUAGE_ID,
    registerLanguage,
} from "../monaco/monacoLanguage"

import {
    DARK_EDITOR_THEME,
    LIGHT_EDITOR_THEME,
    registerEditorThemes,
} from "../monaco/monacoTheme"

import "../monaco/monacoSetup"

import { useDocumentStore } from "@/stores/documentStore"
import { useTheme } from "@/hooks/useTheme"

import { saveActiveDocument } from "@/services/fileService"

export function SourceEditor() {

    const activeDocument = useDocumentStore(
        (state) =>
            state.documents.find(
                (document) =>
                    document.id === state.activeDocumentId
            )
    )

    const updateDocument = useDocumentStore(
        (state) => state.updateDocument
    )

    const setCursorPosition = useDocumentStore(
        (state) => state.setCursorPosition
    )

    const { resolvedTheme } = useTheme()

    const handleBeforeMount: BeforeMount = (monaco) => {

        registerLanguage(monaco)

        registerEditorThemes(monaco)
    }

    const handleMount: OnMount = (editor, monaco) => {

        function updateCursorPosition() {

            const position = editor.getPosition()

            if (position) {
                setCursorPosition({
                    line: position.lineNumber,
                    column: position.column,
                })
            }
        }

        const cursorListener =
            editor.onDidChangeCursorPosition(
                updateCursorPosition
            )

        const modelListener =
            editor.onDidChangeModel(
                updateCursorPosition
            )

        editor.onDidDispose(() => {
            cursorListener.dispose()
            modelListener.dispose()
        })

        editor.addCommand(
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
            saveActiveDocument
        )

        updateCursorPosition()

        editor.focus()
    }

    if (!activeDocument) {
        return null
    }

    return (
        <div className="h-full min-h-0 w-full min-w-0">

            <Editor

                height="100%"
                width="100%"

                path={
                    `inmemory://workspace/${activeDocument.id}/${encodeURIComponent(activeDocument.name)}`
                }

                language={LANGUAGE_ID}

                value={activeDocument.content}

                theme={
                    resolvedTheme === "dark"
                        ? DARK_EDITOR_THEME
                        : LIGHT_EDITOR_THEME
                }

                beforeMount={handleBeforeMount}
                onMount={handleMount}

                saveViewState
                keepCurrentModel

                onChange={(value) => {

                    updateDocument(
                        activeDocument.id,
                        value ?? ""
                    )
                }}

                loading={
                    <div className="flex h-full items-center
                                    justify-center bg-workspace
                                    text-sm text-muted-foreground">

                        Loading editor...

                    </div>
                }

                options={{

                    automaticLayout: true,

                    fontFamily:
                        '"Consolas", "Menlo", monospace',

                    fontSize: 14,
                    lineHeight: 23,

                    tabSize: 4,
                    insertSpaces: true,
                    detectIndentation: false,

                    autoIndent: "full",

                    lineNumbers: "on",
                    lineNumbersMinChars: 4,

                    minimap: {
                        enabled: true,
                        renderCharacters: false,
                        maxColumn: 80,
                    },

                    scrollBeyondLastLine: false,

                    smoothScrolling: true,

                    cursorSmoothCaretAnimation: "on",
                    cursorBlinking: "smooth",

                    renderLineHighlight: "all",

                    folding: true,

                    bracketPairColorization: {
                        enabled: true,
                    },

                    guides: {
                        indentation: true,
                        bracketPairs: true,
                    },

                    padding: {
                        top: 12,
                        bottom: 12,
                    },

                    scrollbar: {
                        verticalScrollbarSize: 10,
                        horizontalScrollbarSize: 10,
                    },

                    wordWrap: "off",

                    quickSuggestions: false,
                    suggestOnTriggerCharacters: false,
                    wordBasedSuggestions: "off",

                    contextmenu: true,

                    glyphMargin: true,
                }}
            />

        </div>
    )
}