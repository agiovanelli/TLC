import { Table2 } from "lucide-react"
import { useMemo } from "react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { SymbolToolbar } from "./SymbolToolbar"
import { SymbolTable } from "./SymbolTable"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { EMPTY_SYMBOLS, getSymbolScopes, filterSymbols, sortSymbols } from "../utils/symbolUtils"

export function SymbolTableViewer() {
    const { activeDocument, report, currentReport, isStale, hasCurrentReport } =
        useDocumentAnalysis("symbols")

    const { searchQuery, kindFilter, scopeFilter } = useViewerPreferencesStore(
        (state) => state.symbols,
    )

    const symbols = currentReport?.symbols ?? EMPTY_SYMBOLS

    const visibleSymbols = useMemo(() => {
        const scopes = getSymbolScopes(symbols)

        const effectiveScope = scopes.some((scope) => scope.id === scopeFilter) ? scopeFilter : null

        return sortSymbols(filterSymbols(symbols, searchQuery, kindFilter, effectiveScope))
    }, [symbols, searchQuery, kindFilter, scopeFilter])

    return (
        <AnalysisViewer
            hasDocument={Boolean(activeDocument)}
            hasReport={Boolean(report)}
            isStale={isStale}
            isEmpty={symbols.length === 0}
            hasMatchingItems={visibleSymbols.length > 0}
            noDocumentMessage={{
                title: "No document selected",
                description: "Open or create a source file to view its symbols.",
            }}
            noReportMessage={{
                title: "No semantic analysis available",
                description:
                    "Analyze the source document to discover its symbols and inferred types.",
            }}
            emptyMessage={{
                icon: Table2,
                title: "No symbols available",
                description: "The analysis returned an empty symbol table.",
            }}
            noMatchesMessage={{
                title: "No matching symbols",
                description: "Try changing your search or filters.",
            }}
            toolbar={<SymbolToolbar symbols={symbols} disabled={!hasCurrentReport} />}
            footer={
                <AnalysisFooter
                    documentName={activeDocument?.name ?? ""}
                    visibleCount={visibleSymbols.length}
                    totalCount={symbols.length}
                    itemLabel="symbols"
                />
            }
        >
            <SymbolTable symbols={visibleSymbols} />
        </AnalysisViewer>
    )
}
