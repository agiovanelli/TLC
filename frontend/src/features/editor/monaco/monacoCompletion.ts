import type * as Monaco from "monaco-editor"

import { useFunctionStore } from "@/stores/functionStore"
import { useLibraryStore } from "@/stores/libraryStore"
import type { FunctionDescriptor } from "@/types/function"

import {
    LANGUAGE_ID,
    LANGUAGE_KEYWORDS,
    LANGUAGE_LOGICAL_OPERATORS,
    LANGUAGE_CONSTANTS,
} from "./monacoLanguage"

interface LanguageSnippet {
    label: string
    description: string
    text: string
}

const SNIPPETS: readonly LanguageSnippet[] = [
    { label: "TEST", description: "Test block", text: 'TEST "${1:Test name}"\n\t${0}\nEND' },
    {
        label: "INPUT",
        description: "Integer input domain",
        text: "INPUT ${1:x} IN ${2:0} TO ${3:100}$0",
    },
    { label: "SET", description: "Assignment", text: "SET ${1:result} = ${2:0}$0" },
    {
        label: "CALL",
        description: "External function call",
        text: "CALL ${1:functionName}(${2})$0",
    },
    { label: "IF", description: "Conditional block", text: "IF ${1:condition} THEN\n\t${0}\nEND" },
    {
        label: "IF ELSE",
        description: "Conditional block with alternative",
        text: "IF ${1:condition} THEN\n\t${2}\nELSE\n\t${0}\nEND",
    },
    {
        label: "FOR",
        description: "Inclusive integer loop",
        text: "FOR ${1:i} = ${2:1} TO ${3:5} THEN\n\t${0}\nEND",
    },
    { label: "AS", description: "Equality assertion", text: "AS ${1:actual}, ${2:expected}$0" },
    { label: "ASTRUE", description: "True assertion", text: "ASTRUE ${1:condition}$0" },
    { label: "ASFALSE", description: "False assertion", text: "ASFALSE ${1:condition}$0" },
    { label: "ASNULL", description: "Null assertion", text: "ASNULL ${1:value}$0" },
]

// Track registration per Monaco instance, not per editor/document mount.
const registrations = new WeakSet<typeof Monaco>()

// Ignore comments and quoted text. Mask completed strings so that CALL inside
// a string cannot be mistaken for a language keyword.
function scanPrefix(prefix: string): string | undefined {
    let inString = false
    let code = ""

    for (let i = 0; i < prefix.length; i++) {
        const character = prefix[i]

        if (inString) {
            if (character === "\\") {
                i++
            } else if (character === '"') {
                inString = false
                code += '"'
            }
        } else if (character === '"') {
            inString = true
            code += '"'
        } else if (character === "?" && prefix[i + 1] === "?") {
            return undefined
        } else {
            code += character
        }
    }

    return inString ? undefined : code
}

function isIdentifier(value: string): boolean {
    return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)
}

const reservedWords = new Set<string>([
    ...LANGUAGE_KEYWORDS,
    ...LANGUAGE_LOGICAL_OPERATORS,
    ...LANGUAGE_CONSTANTS,
])

function createFunctionSnippet(fn: FunctionDescriptor): string {
    const argumentsText = fn.parameters
        .map((parameter, index) => {
            const name =
                isIdentifier(parameter.name) && !reservedWords.has(parameter.name)
                    ? parameter.name
                    : `arg${index + 1}`

            return "${" + (index + 1) + ":" + name + "}"
        })
        .join(", ")

    return `${fn.name}(${argumentsText})$0`
}

export function registerLanguageCompletion(monaco: typeof Monaco): void {
    if (registrations.has(monaco)) {
        return
    }

    const Kind = monaco.languages.CompletionItemKind
    const InsertRule = monaco.languages.CompletionItemInsertTextRule

    monaco.languages.registerCompletionItemProvider(LANGUAGE_ID, {
        // A space immediately after CALL requests the current registry.
        triggerCharacters: [" "],

        provideCompletionItems(model, position, context, token) {
            if (token.isCancellationRequested) {
                return { suggestions: [] }
            }

            const line = model.getLineContent(position.lineNumber)
            const beforeCursor = line.slice(0, position.column - 1)
            if (scanPrefix(beforeCursor) === undefined) {
                return { suggestions: [] }
            }

            const word = model.getWordAtPosition(position)
            if (word && !isIdentifier(word.word)) {
                return { suggestions: [] }
            }
            const startColumn = word?.startColumn ?? position.column
            const endColumn = word?.endColumn ?? position.column
            const prefix = scanPrefix(line.slice(0, startColumn - 1))
            if (prefix === undefined) {
                return { suggestions: [] }
            }

            const range = new monaco.Range(
                position.lineNumber,
                startColumn,
                position.lineNumber,
                endColumn,
            )
            const afterCall = /(?:^|[^a-zA-Z_0-9])CALL[ \t]+$/.test(prefix)
            const suggestions: Monaco.languages.CompletionItem[] = []

            if (afterCall) {
                const libraries = useLibraryStore.getState().libraries
                const readyLibraries = new Map(
                    libraries
                        .filter((library) => library.status === "READY")
                        .map((library) => [library.id, library.name]),
                )
                const hasArguments = /^\s*\(/.test(line.slice(endColumn - 1))
                for (const fn of useFunctionStore.getState().functions) {
                    const libraryName = readyLibraries.get(fn.libraryId)
                    if (!libraryName || !isIdentifier(fn.name) || reservedWords.has(fn.name)) {
                        continue
                    }
                    const parameters = fn.parameters
                        .map((parameter) => parameter.javaType)
                        .join(", ")
                    suggestions.push({
                        label: {
                            label: fn.name,
                            detail: `(${parameters})`,
                            description: fn.className,
                        },
                        kind: Kind.Function,
                        detail: `${fn.returnType} · ${libraryName} · ${fn.className}`,
                        filterText: fn.name,
                        insertText: hasArguments ? fn.name : createFunctionSnippet(fn),
                        insertTextRules: hasArguments ? undefined : InsertRule.InsertAsSnippet,
                        range,
                    })
                }
                return { suggestions }
            }

            // Avoid opening the suggestion widget after every ordinary space.
            if (context.triggerKind === monaco.languages.CompletionTriggerKind.TriggerCharacter) {
                return { suggestions: [] }
            }

            for (const keyword of reservedWords) {
                suggestions.push({ label: keyword, kind: Kind.Keyword, insertText: keyword, range })
            }

            const statementStart = prefix.trim().length === 0
            for (const snippet of SNIPPETS) {
                if (!statementStart && snippet.label !== "CALL") {
                    continue
                }
                // Do not insert a multi-line template over existing trailing code.
                if (line.slice(endColumn - 1).trim().length > 0) {
                    continue
                }
                suggestions.push({
                    label: { label: snippet.label, description: "Snippet" },
                    kind: Kind.Snippet,
                    detail: snippet.description,
                    filterText: snippet.label,
                    insertText: snippet.text,
                    insertTextRules: InsertRule.InsertAsSnippet,
                    range,
                })
            }
            return { suggestions }
        },
    })

    registrations.add(monaco)
}
