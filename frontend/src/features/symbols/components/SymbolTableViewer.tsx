import {

    FileCode,

    ScanSearch,

    RefreshCw,

    Table2,

    SearchX,

} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { useMemo } from "react"

import { SymbolToolbar } from "./SymbolToolbar"

import { SymbolTable } from "./SymbolTable"

import { useDocumentStore } from "@/stores/documentStore"

import { useSymbolStore } from "@/stores/symbolStore"

import {

    getCurrentSymbols,

    getSymbolScopes,

    filterSymbols,

    sortSymbols,

} from "../utils/symbolUtils"


interface EmptyStateProps {

    icon: LucideIcon

    title: string

    description: string

    iconColor?: string
}


function EmptyState({

    icon: Icon,

    title,

    description,

    iconColor = "text-muted-foreground/60",

}: EmptyStateProps) {

    return (

        <div className="flex min-h-0 flex-1 flex-col
                        items-center justify-center
                        gap-2 overflow-auto p-4 text-center">

            <Icon className={`size-7 shrink-0 ${iconColor}`} />

            <p className="text-xs font-medium">

                {title}

            </p>

            <p className="max-w-80 text-[11px]
                          text-muted-foreground">

                {description}

            </p>

        </div>
    )
}


export function SymbolTableViewer() {

    const activeDocument = useDocumentStore(

        (state) => state.documents.find(

            (document) =>
                document.id === state.activeDocumentId
        )
    )

    const report = useSymbolStore(

        (state) =>

            activeDocument

                ? state.reports[activeDocument.id]

                : undefined
    )

    const searchQuery = useSymbolStore(
        (state) => state.searchQuery
    )

    const kindFilter = useSymbolStore(
        (state) => state.kindFilter
    )

    const scopeFilter = useSymbolStore(
        (state) => state.scopeFilter
    )

    const isStale = Boolean(

        activeDocument &&

        report &&

        report.sourceContent !== activeDocument.content
    )

    const symbols = getCurrentSymbols(

        report,

        activeDocument?.content ?? ""
    )

    const visibleSymbols = useMemo(() => {

        const scopes = getSymbolScopes(symbols)

        const effectiveScope = scopes.some(
            (scope) => scope.id === scopeFilter
        )
            ? scopeFilter
            : null

        return sortSymbols(

            filterSymbols(

                symbols,

                searchQuery,

                kindFilter,

                effectiveScope
            )
        )

    }, [
        symbols,
        searchQuery,
        kindFilter,
        scopeFilter,
    ])

    const hasCurrentReport = Boolean(

        activeDocument &&

        report &&

        !isStale
    )

    return (

        <section className="flex h-full min-h-0
                            min-w-0 flex-col overflow-hidden">

            <SymbolToolbar

                symbols={symbols}

                disabled={!hasCurrentReport}
            />

            {!activeDocument ? (

                <EmptyState

                    icon={FileCode}

                    title="No document selected"

                    description="Open or create a source file to view its symbols."
                />

            ) : !report ? (

                <EmptyState

                    icon={ScanSearch}

                    title="No semantic analysis available"

                    description="Analyze the source document to discover its symbols and inferred types."
                />

            ) : isStale ? (

                <EmptyState

                    icon={RefreshCw}

                    title="Analysis out of date"

                    description="The source document has changed. Run the analysis again."

                    iconColor="text-warning"
                />

            ) : symbols.length === 0 ? (

                <EmptyState

                    icon={Table2}

                    title="No symbols available"

                    description="The analysis returned an empty symbol table."
                />

            ) : visibleSymbols.length === 0 ? (

                <EmptyState

                    icon={SearchX}

                    title="No matching symbols"

                    description="Try changing your search or filters."
                />

            ) : (

                <>

                    <SymbolTable

                        symbols={visibleSymbols}
                    />

                    <footer className="flex h-6 shrink-0
                                       items-center justify-between
                                       border-t px-3 text-[10px]
                                       text-muted-foreground">

                        <span className="min-w-0 truncate">

                            {activeDocument.name}

                        </span>

                        <span className="shrink-0">

                            {visibleSymbols.length}

                            {" of "}

                            {symbols.length}

                            {" symbols"}

                        </span>

                    </footer>

                </>
            )}

        </section>
    )
}