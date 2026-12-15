// Adatta i temi dell’editor alla palette del workspace.
import type * as Monaco from "monaco-editor"

export const DARK_EDITOR_THEME = "workspace-dark"
export const LIGHT_EDITOR_THEME = "workspace-light"

export function registerEditorThemes(monaco: typeof Monaco) {
    monaco.editor.defineTheme(DARK_EDITOR_THEME, {
        base: "vs-dark",
        inherit: true,

        rules: [
            {
                token: "keyword",
                foreground: "C084FC",
                fontStyle: "bold",
            },
            {
                token: "string",
                foreground: "86EFAC",
            },
            {
                token: "number",
                foreground: "FBBF24",
            },
            {
                token: "operator",
                foreground: "818CF8",
            },
            {
                token: "constant",
                foreground: "60A5FA",
            },
            {
                token: "comment",
                foreground: "85858E",
                fontStyle: "italic",
            },
            {
                token: "identifier",
                foreground: "E4E4E7",
            },
        ],

        colors: {
            "editor.background": "#101114",
            "editor.foreground": "#E4E4E7",

            "editorLineNumber.foreground": "#52525B",
            "editorLineNumber.activeForeground": "#D4D4D8",

            "editor.lineHighlightBackground": "#18191D",

            "editor.selectionBackground": "#373B65",
            "editorCursor.foreground": "#818CF8",

            "editorIndentGuide.background1": "#2B2D33",
            "editorIndentGuide.activeBackground1": "#52525B",

            "editorBracketMatch.background": "#292B3D",
            "editorBracketMatch.border": "#818CF8",

            "editorWidget.background": "#18191D",
            "editorWidget.border": "#2B2D33",

            "minimap.background": "#101114",
        },
    })

    monaco.editor.defineTheme(LIGHT_EDITOR_THEME, {
        base: "vs",
        inherit: true,

        rules: [
            {
                token: "keyword",
                foreground: "7C3AED",
                fontStyle: "bold",
            },
            {
                token: "string",
                foreground: "15803D",
            },
            {
                token: "number",
                foreground: "B45309",
            },
            {
                token: "operator",
                foreground: "4338CA",
            },
            {
                token: "constant",
                foreground: "2563EB",
            },
            {
                token: "comment",
                foreground: "71717A",
                fontStyle: "italic",
            },
            {
                token: "identifier",
                foreground: "18181B",
            },
        ],

        colors: {
            "editor.background": "#FFFFFF",
            "editor.foreground": "#18181B",

            "editorLineNumber.foreground": "#A1A1AA",
            "editorLineNumber.activeForeground": "#18181B",

            "editor.lineHighlightBackground": "#F8F9FB",

            "editor.selectionBackground": "#E0E7FF",
            "editorCursor.foreground": "#4F46E5",

            "editorIndentGuide.background1": "#E0E2E7",
            "editorIndentGuide.activeBackground1": "#A1A1AA",

            "editorBracketMatch.background": "#E0E7FF",
            "editorBracketMatch.border": "#4F46E5",

            "editorWidget.background": "#F8F9FB",
            "editorWidget.border": "#E0E2E7",

            "minimap.background": "#FFFFFF",
        },
    })
}
