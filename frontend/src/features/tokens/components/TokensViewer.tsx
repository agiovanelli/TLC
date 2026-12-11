import { FileCode, ScanSearch, RefreshCw, List, SearchX } from "lucide-react"

import { useMemo } from "react"

import { EmptyState } from "@/components/common/EmptyState"

import { TokenToolbar } from "./TokenToolbar"
import { TokenTable } from "./TokenTable"

import { useActiveDocument } from "@/hooks/useActiveDocument"
import { useTokenStore } from "@/stores/tokenStore"

import { getCurrentTokens, filterTokens } from "../utils/tokenUtils"

export function TokensViewer() {
    const activeDocument = useActiveDocument()

    const report = useTokenStore((state) =>
        activeDocument ? state.reports[activeDocument.id] : undefined,
    )

    const searchQuery = useTokenStore((state) => state.searchQuery)

    const showHiddenTokens = useTokenStore((state) => state.showHiddenTokens)

    const isStale = Boolean(
        activeDocument && report && report.sourceContent !== activeDocument.content,
    )

    const tokens = getCurrentTokens(report, activeDocument?.content ?? "")

    const visibleTokens = useMemo(
        () => filterTokens(tokens, searchQuery, showHiddenTokens),
        [tokens, searchQuery, showHiddenTokens],
    )

    const hasCurrentReport = Boolean(activeDocument && report && !isStale)

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
            <TokenToolbar tokens={tokens} disabled={!hasCurrentReport} />

            {!activeDocument ? (
                <EmptyState
                    icon={FileCode}
                    title="No document selected"
                    description="Open or create a source file to view tokens."
                />
            ) : !report ? (
                <EmptyState
                    icon={ScanSearch}
                    title="No lexical analysis available"
                    description="Analyze the source document to discover its tokens."
                />
            ) : isStale ? (
                <EmptyState
                    icon={RefreshCw}
                    title="Analysis out of date"
                    description="The source document has changed. Run the analysis again."
                    iconColor="text-warning"
                />
            ) : tokens.length === 0 ? (
                <EmptyState
                    icon={List}
                    title="No tokens available"
                    description="The lexical analysis returned no tokens."
                />
            ) : visibleTokens.length === 0 ? (
                <EmptyState
                    icon={SearchX}
                    title="No matching tokens"
                    description="Change your search or enable hidden tokens."
                />
            ) : (
                <>
                    <TokenTable tokens={visibleTokens} />

                    <footer className="flex h-6 shrink-0 items-center justify-between border-t px-3 text-[10px] text-muted-foreground">
                        <span className="min-w-0 truncate">{activeDocument.name}</span>

                        <span className="shrink-0">
                            {visibleTokens.length} of {tokens.length} tokens
                        </span>
                    </footer>
                </>
            )}
        </section>
    )
}
