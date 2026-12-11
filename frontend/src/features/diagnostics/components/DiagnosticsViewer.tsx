import { FileCode, ScanSearch, RefreshCw, CircleCheck, SearchX } from "lucide-react"

import { useMemo } from "react"

import { EmptyState } from "@/components/common/EmptyState"

import { DiagnosticToolbar } from "./DiagnosticToolbar"
import { DiagnosticTable } from "./DiagnosticTable"

import { useActiveDocument } from "@/hooks/useActiveDocument"
import { useDiagnosticStore } from "@/stores/diagnosticStore"

import { getCurrentDiagnostics, filterDiagnostics, sortDiagnostics } from "../utils/diagnosticUtils"

export function DiagnosticsViewer() {
    const activeDocument = useActiveDocument()

    const report = useDiagnosticStore((state) =>
        activeDocument ? state.reports[activeDocument.id] : undefined,
    )

    const severityFilter = useDiagnosticStore((state) => state.severityFilter)

    const searchQuery = useDiagnosticStore((state) => state.searchQuery)

    const isStale = Boolean(
        activeDocument && report && report.sourceContent !== activeDocument.content,
    )

    const diagnostics = getCurrentDiagnostics(report, activeDocument?.content ?? "")

    const visibleDiagnostics = useMemo(
        () => sortDiagnostics(filterDiagnostics(diagnostics, severityFilter, searchQuery)),
        [diagnostics, severityFilter, searchQuery],
    )

    const canFilter = Boolean(activeDocument && report && !isStale && diagnostics.length > 0)

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
            <DiagnosticToolbar diagnostics={diagnostics} disabled={!canFilter} />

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
                    <DiagnosticTable diagnostics={visibleDiagnostics} />

                    <footer className="flex h-6 shrink-0 items-center justify-between border-t px-3 text-[10px] text-muted-foreground">
                        <span className="min-w-0 truncate">{activeDocument.name}</span>

                        <span className="shrink-0">
                            {visibleDiagnostics.length} of {diagnostics.length} diagnostics
                        </span>
                    </footer>
                </>
            )}
        </section>
    )
}
