// Definisce la lingua e le regole di evidenziazione sintattica dell’editor.
import type * as Monaco from "monaco-editor"

export const LANGUAGE_ID = "test-language"

export const LANGUAGE_KEYWORDS = [
    "TEST",
    "END",
    "INPUT",
    "IN",
    "SET",
    "CALL",
    "AS",
    "ASTRUE",
    "ASFALSE",
    "ASNULL",
    "IF",
    "THEN",
    "ELSE",
    "FOR",
    "TO",
] as const

export const LANGUAGE_LOGICAL_OPERATORS = ["AND", "OR", "NOT"] as const
export const LANGUAGE_CONSTANTS = ["TRUE", "FALSE", "NULL"] as const

let registered = false

export function registerLanguage(monaco: typeof Monaco) {
    if (registered) {
        return
    }

    monaco.languages.register({
        id: LANGUAGE_ID,
        extensions: [".test"],
        aliases: ["Test Language"],
    })

    monaco.languages.setMonarchTokensProvider(LANGUAGE_ID, {
        ignoreCase: false,

        keywords: [...LANGUAGE_KEYWORDS],

        logicalOperators: [...LANGUAGE_LOGICAL_OPERATORS],

        constants: [...LANGUAGE_CONSTANTS],

        tokenizer: {
            root: [
                [/\?\?.*$/, "comment"],

                [
                    /"/,
                    {
                        token: "string.quote",
                        next: "@string",
                    },
                ],

                [
                    /[a-zA-Z_][a-zA-Z0-9_]*/,
                    {
                        cases: {
                            "@keywords": "keyword",
                            "@logicalOperators": "operator",
                            "@constants": "constant",
                            "@default": "identifier",
                        },
                    },
                ],

                [/\d+\.\d+/, "number.float"],

                [/\d+/, "number"],

                [/==|!=|<=|>=|[=<>+\-*/%]/, "operator"],

                [/[()]/, "@brackets"],

                [/,/, "delimiter"],

                [/\s+/, "white"],
            ],

            string: [
                [/[^\\"]+/, "string"],

                [/\\./, "string.escape"],

                [
                    /"/,
                    {
                        token: "string.quote",
                        next: "@pop",
                    },
                ],
            ],
        },
    })

    monaco.languages.setLanguageConfiguration(LANGUAGE_ID, {
        wordPattern: /[a-zA-Z_][a-zA-Z0-9_]*|\d+(?:\.\d+)?/g,

        comments: {
            lineComment: "??",
        },

        brackets: [["(", ")"]],

        autoClosingPairs: [
            { open: "(", close: ")" },
            {
                open: '"',
                close: '"',
                notIn: ["string", "comment"],
            },
        ],

        surroundingPairs: [
            { open: "(", close: ")" },
            { open: '"', close: '"' },
        ],

        indentationRules: {
            increaseIndentPattern: /^\s*(?:TEST\b.*|(?:IF|FOR)\b.*\bTHEN|ELSE)\s*(?:\?\?.*)?$/,

            decreaseIndentPattern: /^\s*(?:END|ELSE)\b/,
        },
    })

    registered = true
}
