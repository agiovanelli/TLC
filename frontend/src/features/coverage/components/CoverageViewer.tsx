import { isCoverageForExecution } from "@/lib/analysisUtils"

import { ChartNoAxesCombined } from "lucide-react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"

import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { CoverageToolbar } from "./CoverageToolbar"
import { CoverageSummary } from "./CoverageSummary"
import { CoverageTable } from "./CoverageTable"

import {
    EMPTY_COVERAGE_TESTS,
    createCoverageRows,
    getCoverageStatistics,
    filterCoverageRows,
} from "../utils/coverageUtils"

export function CoverageViewer() {
    const {
        activeDocument,
        report,
        currentReport,
        isStale,
    } = useDocumentAnalysis("coverage")

    const {
        currentReport: executionReport,
    } = useDocumentAnalysis("execution")

    const {
        currentReport: generationReport,
    } = useDocumentAnalysis("generation")

    const {
        searchQuery,
        selectedTestId,
        kindFilter,
        statusFilter,
    } = useViewerPreferencesStore(
        (state) => state.coverage,
    )

    const setSearchQuery = useViewerPreferencesStore(
        (state) => state.setCoverageSearchQuery,
    )

    const setSelectedTest = useViewerPreferencesStore(
        (state) => state.setCoverageSelectedTest,
    )

    const setKindFilter = useViewerPreferencesStore(
        (state) => state.setCoverageKindFilter,
    )

    const setStatusFilter = useViewerPreferencesStore(
        (state) => state.setCoverageStatusFilter,
    )

    // Evita di mostrare copertura relativa a un'esecuzione precedente.
    const validCoverageReport =
        currentReport &&
        executionReport &&
        generationReport &&
        isCoverageForExecution(
            currentReport,
            executionReport,
            generationReport,
        )
            ? currentReport
            : undefined

    const isExecutionMismatch =
        currentReport !== undefined &&
        validCoverageReport === undefined

    const tests =
        validCoverageReport?.tests ??
        EMPTY_COVERAGE_TESTS

    const selectedTest = tests.find(
        (test) =>
            test.testId === selectedTestId,
    )

    const effectiveTestId =
        selectedTest?.testId ?? null

    const scopedTests = selectedTest
        ? [selectedTest]
        : tests

    const rows =
        createCoverageRows(scopedTests)

    const statistics =
        getCoverageStatistics(scopedTests)

    const visibleRows =
        filterCoverageRows(rows, {
            kind: kindFilter,
            status: statusFilter,
            searchQuery,
        })

    return (
        <AnalysisViewer
            hasDocument={Boolean(activeDocument)}

            hasReport={Boolean(report)}

            isStale={
                isStale ||
                isExecutionMismatch
            }

            isEmpty={rows.length === 0}

            hasMatchingItems={
                visibleRows.length > 0
            }

            noDocumentMessage={{
                title: "No document selected",

                description:
                    "Open or create a source file to view coverage results.",
            }}

            noReportMessage={{
                icon: ChartNoAxesCombined,

                title: "No coverage results available",

                description:
                    "Run test cases with coverage analysis to inspect covered and uncovered targets.",
            }}

            emptyMessage={{
                icon: ChartNoAxesCombined,

                title: "No coverage targets available",

                description:
                    "The coverage report contains no targets for the selected test.",
            }}

            noMatchesMessage={{
                title: "No matching coverage targets",

                description:
                    "Try changing the coverage metric, status or search query.",
            }}

            toolbar={
                <>
                    {validCoverageReport && (
                        <CoverageSummary
                            statistics={statistics}
                        />
                    )}

                    <CoverageToolbar
                        tests={tests}

                        selectedTestId={effectiveTestId}

                        onTestSelect={setSelectedTest}

                        kindFilter={kindFilter}

                        onKindFilterChange={setKindFilter}

                        statusFilter={statusFilter}

                        onStatusFilterChange={setStatusFilter}

                        searchQuery={searchQuery}

                        onSearchQueryChange={setSearchQuery}

                        disabled={!validCoverageReport}
                    />
                </>
            }

            footer={
                <AnalysisFooter
                    documentName={
                        activeDocument?.name ?? ""
                    }

                    visibleCount={
                        visibleRows.length
                    }

                    totalCount={
                        rows.length
                    }

                    itemLabel="targets"
                />
            }
        >
            <CoverageTable
                rows={visibleRows}
            />
        </AnalysisViewer>
    )
}