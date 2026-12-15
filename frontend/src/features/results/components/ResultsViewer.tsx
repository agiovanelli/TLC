import { isExecutionCompatible } from "@/lib/analysisUtils"

import { ListChecks } from "lucide-react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"

import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"

import { ResultsToolbar } from "./ResultsToolbar"
import { ResultsTable } from "./ResultsTable"
import { ExecutionSummary } from "./ExecutionSummary"
import { ExecutionDetails } from "./ExecutionDetails"

import {
    createExecutionRows,
    filterExecutionRows,
    getExecutionStatistics,
    type ExecutionResultRow,
} from "../utils/resultUtils"

import type { TestGenerationResult } from "@/types/generation"

const EMPTY_TESTS: readonly TestGenerationResult[] = []

export function ResultsViewer() {
    const { activeDocument, report, currentReport, isStale } = useDocumentAnalysis("execution")

    const { currentReport: generationReport } = useDocumentAnalysis("generation")

    const { searchQuery, selectedTestId, statusFilter } = useViewerPreferencesStore(
        (state) => state.results,
    )

    const setSearchQuery = useViewerPreferencesStore((state) => state.setResultsSearchQuery)

    const setSelectedTest = useViewerPreferencesStore((state) => state.setResultsSelectedTest)

    const setStatusFilter = useViewerPreferencesStore((state) => state.setResultsStatusFilter)

    const inspection = useViewerPreferencesStore((state) => state.executionInspection)

    const setInspection = useViewerPreferencesStore((state) => state.setExecutionInspection)

    const validExecutionReport =
        currentReport && generationReport && isExecutionCompatible(currentReport, generationReport)
            ? currentReport
            : undefined

    const isGenerationMismatch = currentReport !== undefined && validExecutionReport === undefined

    const tests = validExecutionReport ? (generationReport?.tests ?? EMPTY_TESTS) : EMPTY_TESTS

    const effectiveTestId = tests.some((test) => test.testId === selectedTestId)
        ? selectedTestId
        : null

    const rows = createExecutionRows(generationReport, validExecutionReport)

    const visibleRows = filterExecutionRows(rows, {
        testId: effectiveTestId,
        status: statusFilter,
        searchQuery,
    })

    // Il riepilogo riguarda tutta l'ultima esecuzione, non solo le righe filtrate.
    const statistics = getExecutionStatistics(rows)

    const validInspection =
        inspection &&
        validExecutionReport &&
        generationReport &&
        inspection.documentId === validExecutionReport.documentId &&
        inspection.generationId === generationReport.generationId &&
        inspection.executionId === validExecutionReport.executionId
            ? inspection
            : null

    const selectedRow = validInspection
        ? visibleRows.find(
              (row) =>
                  row.key === getGeneratedCaseKey(validInspection.testId, validInspection.caseId),
          )
        : undefined

    function selectRow(row: ExecutionResultRow) {
        if (!validExecutionReport || !generationReport) {
            return
        }

        setInspection({
            documentId: validExecutionReport.documentId,

            generationId: generationReport.generationId,

            executionId: validExecutionReport.executionId,

            testId: row.testId,

            caseId: row.testCase.caseId,
        })
    }

    return (
        <AnalysisViewer
            hasDocument={Boolean(activeDocument)}
            hasReport={Boolean(report)}
            isStale={isStale || isGenerationMismatch}
            isEmpty={rows.length === 0}
            hasMatchingItems={visibleRows.length > 0}

            noDocumentMessage={{
                title: "No document selected",
                description: "Open or create a source file to view execution results.",
            }}

            noReportMessage={{
                icon: ListChecks,
                title: "No execution results available",
                description: "Generate and run test cases to inspect their results.",
            }}

            emptyMessage={{
                icon: ListChecks,
                title: "No test case results",
                description: "No generated cases are available in the current execution report.",
            }}

            noMatchesMessage={{
                title: "No matching results",
                description: "Try changing the test, execution status or search query.",
            }}

            toolbar={
                <>
                    {validExecutionReport && (
                        <ExecutionSummary
                            statistics={statistics}
                            durationMs={validExecutionReport.durationMs}
                        />
                    )}

                    <ResultsToolbar
                        tests={tests}
                        selectedTestId={effectiveTestId}
                        onTestSelect={setSelectedTest}
                        statusFilter={statusFilter}
                        onStatusFilterChange={setStatusFilter}
                        searchQuery={searchQuery}
                        onSearchQueryChange={setSearchQuery}
                        disabled={!validExecutionReport}
                    />
                </>
            }

            footer={
                <AnalysisFooter
                    documentName={activeDocument?.name ?? ""}
                    visibleCount={visibleRows.length}
                    totalCount={rows.length}
                    itemLabel="cases"
                />
            }
        >
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                    <ResultsTable
                        rows={visibleRows}
                        selectedRowKey={selectedRow?.key ?? null}
                        onRowSelect={selectRow}
                    />
                </div>

                {selectedRow && (
                    <div className="flex h-1/2 min-h-0 shrink-0 flex-col overflow-hidden">
                        <ExecutionDetails row={selectedRow} onClose={() => setInspection(null)} />
                    </div>
                )}
            </div>
        </AnalysisViewer>
    )
}
