// Presenta gli esiti delle fasi e le segnalazioni del report corrente con filtri indipendenti.
import { CircleCheck } from "lucide-react"
import { useMemo } from "react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { DiagnosticToolbar } from "./DiagnosticToolbar"
import { DiagnosticTable } from "./DiagnosticTable"
import { AnalysisPhaseSummary } from "./AnalysisPhaseSummary"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { EMPTY_DIAGNOSTICS, filterDiagnostics, sortDiagnostics } from "../utils/diagnosticUtils"

export function DiagnosticsViewer() {
    const { activeDocument, report, currentReport, isStale, hasCurrentReport } =
        useDocumentAnalysis("diagnostics")

    const { severityFilter, searchQuery, categoryFilter } = useViewerPreferencesStore(
        (state) => state.diagnostics,
    )

    const diagnostics = currentReport?.diagnostics ?? EMPTY_DIAGNOSTICS

    const visibleDiagnostics = useMemo(
        () =>
            sortDiagnostics(
                filterDiagnostics(diagnostics, severityFilter, searchQuery, categoryFilter),
            ),
        [diagnostics, severityFilter, searchQuery, categoryFilter],
    )

    return (
        <AnalysisViewer
            hasDocument={Boolean(activeDocument)}
            hasReport={Boolean(report)}
            isStale={isStale}
            isEmpty={diagnostics.length === 0}
            hasMatchingItems={visibleDiagnostics.length > 0}
            noDocumentMessage={{
                title: "No document selected",
                description: "Open or create a source file to view diagnostics.",
            }}
            noReportMessage={{
                title: "No analysis available",
                description: "Analyze the source document to discover errors and warnings.",
            }}
            emptyMessage={{
                icon: CircleCheck,
                title: "No problems detected",
                description: "The analysis completed without reported diagnostics.",
                iconColor: "text-success",
            }}
            noMatchesMessage={{
                title: "No matching diagnostics",
                description: "Try changing your search, severity or category filter.",
            }}
            toolbar={
                <>
                    {currentReport && <AnalysisPhaseSummary phases={currentReport.phases} />}
                    <DiagnosticToolbar
                        diagnostics={diagnostics}
                        disabled={!hasCurrentReport || diagnostics.length === 0}
                    />
                </>
            }
            footer={
                <AnalysisFooter
                    documentName={activeDocument?.name ?? ""}
                    visibleCount={visibleDiagnostics.length}
                    totalCount={diagnostics.length}
                    itemLabel="diagnostics"
                />
            }
        >
            <DiagnosticTable diagnostics={visibleDiagnostics} />
        </AnalysisViewer>
    )
}
