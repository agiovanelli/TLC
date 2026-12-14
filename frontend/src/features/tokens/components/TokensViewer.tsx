import { List } from "lucide-react"
import { useMemo } from "react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { TokenToolbar } from "./TokenToolbar"
import { TokenTable } from "./TokenTable"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { EMPTY_TOKENS, filterTokens } from "../utils/tokenUtils"

export function TokensViewer() {
    const { activeDocument, report, currentReport, isStale, hasCurrentReport } =
        useDocumentAnalysis("tokens")

    const { searchQuery, showHiddenTokens } = useViewerPreferencesStore((state) => state.tokens)

    const tokens = currentReport?.tokens ?? EMPTY_TOKENS

    const visibleTokens = useMemo(
        () => filterTokens(tokens, searchQuery, showHiddenTokens),
        [tokens, searchQuery, showHiddenTokens],
    )

    return (
        <AnalysisViewer
            hasDocument={Boolean(activeDocument)}
            hasReport={Boolean(report)}
            isStale={isStale}
            isEmpty={tokens.length === 0}
            hasMatchingItems={visibleTokens.length > 0}
            noDocumentMessage={{
                title: "No document selected",
                description: "Open or create a source file to view tokens.",
            }}
            noReportMessage={{
                title: "No lexical analysis available",
                description: "Analyze the source document to discover its tokens.",
            }}
            emptyMessage={{
                icon: List,
                title: "No tokens available",
                description: "The lexical analysis returned no tokens.",
            }}
            noMatchesMessage={{
                title: "No matching tokens",
                description: "Change your search or enable hidden tokens.",
            }}
            toolbar={<TokenToolbar tokens={tokens} disabled={!hasCurrentReport} />}
            footer={
                <AnalysisFooter
                    documentName={activeDocument?.name ?? ""}
                    visibleCount={visibleTokens.length}
                    totalCount={tokens.length}
                    itemLabel="tokens"
                />
            }
        >
            <TokenTable tokens={visibleTokens} />
        </AnalysisViewer>
    )
}
