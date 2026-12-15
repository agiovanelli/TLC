// Raccoglie le preferenze comuni dell’editor in una configurazione condivisa.
import type { editor } from "monaco-editor"

export const MONACO_EDITOR_OPTIONS: editor.IStandaloneEditorConstructionOptions = {
    automaticLayout: true,

    fontFamily: '"Consolas", "Menlo", monospace',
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

    quickSuggestions: {
        other: true,
        comments: false,
        strings: false,
    },
    snippetSuggestions: "inline",
    suggestOnTriggerCharacters: true,
    wordBasedSuggestions: "off",

    contextmenu: true,
    glyphMargin: true,
}
