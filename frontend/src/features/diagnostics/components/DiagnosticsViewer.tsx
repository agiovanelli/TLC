import {

    FileCode,

    ScanSearch,

    RefreshCw,

    CircleCheck,

    SearchX,

} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { useMemo } from "react"

import { DiagnosticToolbar } from "./DiagnosticToolbar"

import { DiagnosticTable } from "./DiagnosticTable"

import { useDocumentStore } from "@/stores/documentStore"

import { useDiagnosticStore } from "@/stores/diagnosticStore"

import {

    getCurrentDiagnostics,

    filterDiagnostics,

    sortDiagnostics,

} from "../utils/diagnosticUtils"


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


export function DiagnosticsViewer() {

    const activeDocument = useDocumentStore(

        (state) => state.documents.find(

            (document) =>
                document.id === state.activeDocumentId
        )
    )

    const report = useDiagnosticStore(

        (state) =>

            activeDocument

                ? state.reports[activeDocument.id]

                : undefined
    )

    const severityFilter = useDiagnosticStore(
        (state) => state.severityFilter
    )

    const searchQuery = useDiagnosticStore(
        (state) => state.searchQuery
    )

    const isStale = Boolean(

        activeDocument &&

        report &&

        report.sourceContent !== activeDocument.content
    )

    const diagnostics = getCurrentDiagnostics(

        report,

        activeDocument?.content ?? ""
    )

    const visibleDiagnostics = useMemo(

        () => sortDiagnostics(

            filterDiagnostics(

                diagnostics,

                severityFilter,

                searchQuery
            )
        ),

        [diagnostics, severityFilter, searchQuery]
    )

    const canFilter = Boolean(

        activeDocument &&

        report &&

        !isStale &&

        diagnostics.length > 0
    )

    return (

        <section className="flex h-full min-h-0
                            min-w-0 flex-col overflow-hidden">

            <DiagnosticToolbar

                diagnostics={diagnostics}

                disabled={!canFilter}
            />

            {!activeDocument ? (

                <EmptyState

                    icon={FileCode}

                    title="No document selected"

                    description="Open or create a source file to view diagnostics."
                />

            ) : !report ? (

                <EmptyState

                    icon={ScanSearch}

                    title="No analysis available"

                    description="Analyze the source document to discover errors and warnings."
                />

            ) : isStale ? (

                <EmptyState

                    icon={RefreshCw}

                    title="Analysis out of date"

                    description="The source document has changed. Run the analysis again."

                    iconColor="text-warning"
                />

            ) : diagnostics.length === 0 ? (

                <EmptyState

                    icon={CircleCheck}

                    title="No problems detected"

                    description="The analysis completed without reported diagnostics."

                    iconColor="text-success"
                />

            ) : visibleDiagnostics.length === 0 ? (

                <EmptyState

                    icon={SearchX}

                    title="No matching diagnostics"

                    description="Try changing your search or severity filter."
                />

            ) : (

                <>

                    <DiagnosticTable

                        diagnostics={visibleDiagnostics}
                    />

                    <footer className="flex h-6 shrink-0
                                       items-center justify-between
                                       border-t px-3 text-[10px]
                                       text-muted-foreground">

                        <span className="truncate">

                            {activeDocument.name}

                        </span>

                        <span className="shrink-0">

                            {visibleDiagnostics.length}

                            {" of "}

                            {diagnostics.length}

                            {" diagnostics"}

                        </span>

                    </footer>

                </>
            )}

        </section>
    )
}