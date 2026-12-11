import { FileCode, ScanSearch, RefreshCw, Table2, SearchX } from "lucide-react"

import { useMemo } from "react"

import { EmptyState } from "@/components/common/EmptyState"

import { SymbolToolbar } from "./SymbolToolbar"
import { SymbolTable } from "./SymbolTable"

import { useActiveDocument } from "@/hooks/useActiveDocument"
import { useSymbolStore } from "@/stores/symbolStore"

import {
    getCurrentSymbols,
    getSymbolScopes,
    filterSymbols,
    sortSymbols,
} from "../utils/symbolUtils"

export function SymbolTableViewer() {
    const activeDocument = useActiveDocument()

    const report = useSymbolStore((state) =>
        activeDocument ? state.reports[activeDocument.id] : undefined,
    )

    const searchQuery = useSymbolStore((state) => state.searchQuery)

    const kindFilter = useSymbolStore((state) => state.kindFilter)

    const scopeFilter = useSymbolStore((state) => state.scopeFilter)

    const isStale = Boolean(
        activeDocument && report && report.sourceContent !== activeDocument.content,
    )

    const symbols = getCurrentSymbols(report, activeDocument?.content ?? "")

    const visibleSymbols = useMemo(() => {
        const scopes = getSymbolScopes(symbols)

        const effectiveScope = scopes.some((scope) => scope.id === scopeFilter) ? scopeFilter : null

        return sortSymbols(filterSymbols(symbols, searchQuery, kindFilter, effectiveScope))
    }, [symbols, searchQuery, kindFilter, scopeFilter])

    const hasCurrentReport = Boolean(activeDocument && report && !isStale)

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
            <SymbolToolbar symbols={symbols} disabled={!hasCurrentReport} />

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
                    <SymbolTable symbols={visibleSymbols} />

                    <footer className="flex h-6 shrink-0 items-center justify-between border-t px-3 text-[10px] text-muted-foreground">
                        <span className="min-w-0 truncate">{activeDocument.name}</span>

                        <span className="shrink-0">
                            {visibleSymbols.length} of {symbols.length} symbols
                        </span>
                    </footer>
                </>
            )}
        </section>
    )
}
