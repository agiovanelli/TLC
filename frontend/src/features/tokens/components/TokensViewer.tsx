import {
    FileCode,
    ScanSearch,
    RefreshCw,
    List,
    SearchX,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { useMemo } from "react"

import { TokenToolbar } from "./TokenToolbar"

import { TokenTable } from "./TokenTable"

import { useDocumentStore } from "@/stores/documentStore"

import { useTokenStore } from "@/stores/tokenStore"

import {

    getCurrentTokens,

    filterTokens,

} from "../utils/tokenUtils"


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


export function TokensViewer() {

    const activeDocument = useDocumentStore(

        (state) => state.documents.find(

            (document) =>
                document.id === state.activeDocumentId
        )
    )

    const report = useTokenStore(

        (state) =>

            activeDocument

                ? state.reports[activeDocument.id]

                : undefined
    )

    const searchQuery = useTokenStore(
        (state) => state.searchQuery
    )

    const showHiddenTokens = useTokenStore(
        (state) => state.showHiddenTokens
    )

    const isStale = Boolean(

        activeDocument &&

        report &&

        report.sourceContent !== activeDocument.content
    )

    const tokens = getCurrentTokens(

        report,

        activeDocument?.content ?? ""
    )

    const visibleTokens = useMemo(

        () => filterTokens(

            tokens,

            searchQuery,

            showHiddenTokens
        ),

        [tokens, searchQuery, showHiddenTokens]
    )

    const hasCurrentReport = Boolean(

        activeDocument &&

        report &&

        !isStale
    )

    return (

        <section className="flex h-full min-h-0
                            min-w-0 flex-col overflow-hidden">

            <TokenToolbar

                tokens={tokens}

                disabled={!hasCurrentReport}
            />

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

                    <TokenTable

                        tokens={visibleTokens}
                    />

                    <footer className="flex h-6 shrink-0
                                       items-center justify-between
                                       border-t px-3 text-[10px]
                                       text-muted-foreground">

                        <span className="min-w-0 truncate">

                            {activeDocument.name}

                        </span>

                        <span className="shrink-0">

                            {visibleTokens.length}

                            {" of "}

                            {tokens.length}

                            {" tokens"}

                        </span>

                    </footer>

                </>
            )}

        </section>
    )
}