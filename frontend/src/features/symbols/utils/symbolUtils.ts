import type {
    SymbolDescriptor,
    SymbolReport,
    SymbolKind,
    SymbolKindFilter,
    SymbolType,
} from "@/types/symbol"


export const EMPTY_SYMBOLS: SymbolDescriptor[] = []


export const SYMBOL_KIND_LABELS: Record<SymbolKind, string> = {

    variable: "Variable",

    input: "Input",

    "loop-index": "Loop index",
}


export const SYMBOL_TYPE_COLORS: Record<SymbolType, string> = {

    INTEGER: "text-warning",

    DECIMAL: "text-orange-600 dark:text-orange-400",

    STRING: "text-success",

    BOOLEAN: "text-info",

    NULL: "text-violet-600 dark:text-violet-400",

    UNKNOWN: "text-muted-foreground",
}


// --------------------------------------------
// Current report
// --------------------------------------------

export function getCurrentSymbols(

    report: SymbolReport | undefined,

    content: string

): SymbolDescriptor[] {

    if (
        !report ||
        report.sourceContent !== content
    ) {

        return EMPTY_SYMBOLS
    }

    return report.symbols
}


// --------------------------------------------
// Scope options
// --------------------------------------------

export function getSymbolScopes(
    symbols: SymbolDescriptor[]
) {

    const scopes = new Map<string, string>()

    for (const symbol of symbols) {

        scopes.set(
            symbol.scopeId,
            symbol.scopeName
        )
    }

    return Array.from(scopes.entries())

        .map(([id, name]) => ({
            id,
            name,
        }))

        .sort((a, b) =>
            a.name.localeCompare(b.name)
        )
}


// --------------------------------------------
// Symbol counters
// --------------------------------------------

export function getSymbolCounts(
    symbols: SymbolDescriptor[]
) {

    return {

        total: symbols.length,

        variables: symbols.filter(
            (symbol) => symbol.kind === "variable"
        ).length,

        inputs: symbols.filter(
            (symbol) => symbol.kind === "input"
        ).length,

        loopIndices: symbols.filter(
            (symbol) => symbol.kind === "loop-index"
        ).length,
    }
}


// --------------------------------------------
// Search and filter
// --------------------------------------------

export function filterSymbols(

    symbols: SymbolDescriptor[],

    query: string,

    kind: SymbolKindFilter,

    scopeId: string | null

): SymbolDescriptor[] {

    const normalizedQuery =
        query.trim().toLowerCase()

    return symbols.filter((symbol) => {

        const matchesKind =

            kind === "all" ||

            symbol.kind === kind

        const matchesScope =

            scopeId === null ||

            symbol.scopeId === scopeId

        const searchableText = [

            symbol.name,

            symbol.type,

            SYMBOL_KIND_LABELS[symbol.kind],

            symbol.scopeName,

            symbol.mutable
                ? "mutable"
                : "immutable",

            symbol.nullable === null

                ? "unknown"

                : symbol.nullable

                    ? "nullable"

                    : "non-nullable",

        ].join(" ").toLowerCase()

        return (

            matchesKind &&

            matchesScope &&

            searchableText.includes(normalizedQuery)
        )
    })
}


// --------------------------------------------
// Sort by declaration position
// --------------------------------------------

export function sortSymbols(
    symbols: SymbolDescriptor[]
): SymbolDescriptor[] {

    return [...symbols].sort((a, b) => {

        if (!a.declaration && !b.declaration) {

            return a.name.localeCompare(b.name)
        }

        if (!a.declaration) {

            return 1
        }

        if (!b.declaration) {

            return -1
        }

        const lineDifference =

            a.declaration.start.line -
            b.declaration.start.line

        if (lineDifference !== 0) {

            return lineDifference
        }

        return (

            a.declaration.start.column -
            b.declaration.start.column
        )
    })
}