import type * as Monaco from "monaco-editor"

export const LANGUAGE_ID = "test-language"

let registered = false

export function registerLanguage(
    monaco: typeof Monaco
) {

    if (registered) {
        return
    }

    monaco.languages.register({
        id: LANGUAGE_ID,
        extensions: [".test"],
        aliases: ["Test Language"],
    })

    monaco.languages.setMonarchTokensProvider(
        LANGUAGE_ID,
        {
            ignoreCase: false,

            keywords: [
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
            ],

            logicalOperators: [
                "AND",
                "OR",
                "NOT",
            ],

            constants: [
                "TRUE",
                "FALSE",
                "NULL",
            ],

            tokenizer: {

                root: [

                    [/\?\?.*$/, "comment"],

                    [/"/, {
                        token: "string.quote",
                        next: "@string",
                    }],

                    [/[a-zA-Z_][a-zA-Z0-9_]*/, {
                        cases: {
                            "@keywords": "keyword",
                            "@logicalOperators": "operator",
                            "@constants": "constant",
                            "@default": "identifier",
                        },
                    }],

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

                    [/"/, {
                        token: "string.quote",
                        next: "@pop",
                    }],
                ],
            },
        }
    )

    monaco.languages.setLanguageConfiguration(
        LANGUAGE_ID,
        {
            comments: {
                lineComment: "??",
            },

            brackets: [
                ["(", ")"],
            ],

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

                increaseIndentPattern:
                    /^\s*(?:TEST\b.*|(?:IF|FOR)\b.*\bTHEN|ELSE)\s*(?:\?\?.*)?$/,

                decreaseIndentPattern:
                    /^\s*(?:END|ELSE)\b/,
            },
        }
    )

    registered = true
}