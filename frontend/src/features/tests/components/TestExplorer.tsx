import { useMemo, useState } from "react"

import {
    FlaskConical,
    FileCode,
    ListTree,
    ListCollapse,
    SearchX,
    TriangleAlert,
} from "lucide-react"

import { EmptyState } from "@/components/common/EmptyState"
import { IconButton } from "@/components/common/IconButton"
import { SearchInput } from "@/components/common/SearchInput"

import { GenerationSettings } from "@/features/generation/components/GenerationSettings"
import { GeneratedCaseDetails } from "@/features/generation/components/GeneratedCaseDetails"
import { TestExecutionSummary } from "@/features/results/components/TestExecutionSummary"
import { CaseExecutionSummary } from "@/features/results/components/CaseExecutionSummary"

import {
    getCaseExecutionResult,
    getCaseExecutionStatus,
} from "@/features/results/utils/resultUtils"

import {
    GENERATION_STRATEGY_LABELS,
    EMPTY_EXCLUDED_CASE_KEYS,
    getTestCaseKeys,
    getCaseSelectionState,
} from "@/features/generation/utils/generationUtils"

import { useDocumentStore } from "@/stores/documentStore"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useWorkspaceStore } from "@/stores/workspaceStore"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"
import { useGenerationStore } from "@/stores/generationStore"

import { getCurrentReport } from "@/lib/analysisUtils"

import { TestTree } from "./TestTree"
import { TestDetails } from "./TestDetails"

import {
    getTestDocumentGroups,
    filterTestDocumentGroups,
    getTestSelectionKey,
    getCaseSelectionKey,
    getTestCount,
    getCaseCount,
} from "../utils/testUtils"

import type { TestDefinition } from "@/types/test"

import type {
    GeneratedTestCase,
    GenerationObjective,
    GenerationReport,
    TestGenerationResult,
} from "@/types/generation"

type ExplorerSelection =
    | {
          kind: "test"
          documentId: string
          test: TestDefinition
      }
    | {
          kind: "case"
          documentId: string
          test: TestDefinition
          generationId: string
          testCase: GeneratedTestCase
      }

const EMPTY_OBJECTIVES_BY_ID: ReadonlyMap<string, GenerationObjective> = new Map()

const EMPTY_EXCLUDED_CASES: ReadonlySet<string> = new Set()

interface GenerationSummaryProps {
    report: GenerationReport
    result: TestGenerationResult
}

function GenerationSummary({ report, result }: GenerationSummaryProps) {
    return (
        <section className="min-w-0 space-y-2 border-t bg-panel p-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Generation summary
            </h3>

            <div className="space-y-1 text-xs">
                <p className="text-muted-foreground">Strategy</p>

                <p className="font-medium">
                    {GENERATION_STRATEGY_LABELS[report.configuration.strategy]}
                </p>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Generated cases</span>

                <span className="tabular-nums">{result.cases.length}</span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Case limit</span>

                <span className="tabular-nums">{report.configuration.maxCasesPerTest}</span>
            </div>

            {result.warnings.map((warning, index) => (
                <div
                    key={index}
                    className="flex items-start gap-2 rounded-md border border-warning/20 bg-warning/10 p-2"
                >
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" />

                    <p className="min-w-0 break-words text-xs">{warning}</p>
                </div>
            ))}
        </section>
    )
}

export function TestExplorer() {
    const documents = useDocumentStore((state) => state.documents)

    const activeDocumentId = useDocumentStore((state) => state.activeDocumentId)

    const setActiveDocument = useDocumentStore((state) => state.setActiveDocument)

    const reports = useAnalysisStore((state) => state.reports)

    const generationSelections = useGenerationStore((state) => state.selections)

    const setCasesSelected = useGenerationStore((state) => state.setCasesSelected)

    const openAnalysisTab = useWorkspaceStore((state) => state.openAnalysisTab)

    const setCFGSelectedTest = useViewerPreferencesStore((state) => state.setCFGSelectedTest)

    const setResultsViewMode = useViewerPreferencesStore((state) => state.setResultsViewMode)

    const setResultsSelectedTest = useViewerPreferencesStore(
        (state) => state.setResultsSelectedTest,
    )

    const setResultsStatusFilter = useViewerPreferencesStore(
        (state) => state.setResultsStatusFilter,
    )

    const setResultsSearchQuery = useViewerPreferencesStore((state) => state.setResultsSearchQuery)

    const setExecutionInspection = useViewerPreferencesStore(
        (state) => state.setExecutionInspection,
    )

    const inspectExecutionCase = useViewerPreferencesStore((state) => state.inspectExecutionCase)

    const setDataFlowSelectedTest = useViewerPreferencesStore(
        (state) => state.setDataFlowSelectedTest,
    )

    const [searchQuery, setSearchQuery] = useState("")

    const [selection, setSelection] = useState<ExplorerSelection | null>(null)

    const [collapsedDocumentIds, setCollapsedDocumentIds] = useState<ReadonlySet<string>>(
        () => new Set(),
    )

    const [expandedTestKeys, setExpandedTestKeys] = useState<ReadonlySet<string>>(() => new Set())

    const groups = useMemo(() => getTestDocumentGroups(documents, reports), [documents, reports])

    const filteredGroups = useMemo(
        () => filterTestDocumentGroups(groups, searchQuery),
        [groups, searchQuery],
    )

    const excludedCasesByDocument = useMemo(() => {
        const result = new Map<string, ReadonlySet<string>>()

        for (const group of groups) {
            const generationId = group.generationReport?.generationId

            if (!generationId) {
                continue
            }

            const storedSelection = generationSelections[group.documentId]

            const excludedKeys =
                storedSelection?.generationId === generationId
                    ? storedSelection.excludedCaseKeys
                    : EMPTY_EXCLUDED_CASE_KEYS

            result.set(group.documentId, new Set(excludedKeys))
        }

        return result
    }, [groups, generationSelections])

    const totalTestCount = useMemo(() => getTestCount(groups), [groups])

    const visibleTestCount = useMemo(() => getTestCount(filteredGroups), [filteredGroups])

    const totalCaseCount = useMemo(() => getCaseCount(groups), [groups])

    const visibleCaseCount = useMemo(() => getCaseCount(filteredGroups), [filteredGroups])

    const selectedCaseCount = useMemo(() => {
        let count = 0

        for (const group of groups) {
            const excludedCases =
                excludedCasesByDocument.get(group.documentId) ?? EMPTY_EXCLUDED_CASES

            for (const entry of group.tests) {
                if (!entry.generation) {
                    continue
                }

                const caseKeys = getTestCaseKeys(entry.generation)

                const state = getCaseSelectionState(caseKeys, excludedCases)

                count += state.selectedCount
            }
        }

        return count
    }, [groups, excludedCasesByDocument])

    const isSearching = searchQuery.trim().length > 0

    const selectedGroup = selection
        ? groups.find((group) => group.documentId === selection.documentId)
        : undefined

    const selectedEntry = selectedGroup?.tests.find((entry) => entry.definition === selection?.test)

    const selectedTest = selectedEntry?.definition

    const selectedDocument = selectedGroup
        ? documents.find((document) => document.id === selectedGroup.documentId)
        : undefined

    const generationReport = selectedGroup?.generationReport

    const generationResult = selectedEntry?.generation

    const selectedCase =
        selection?.kind === "case" && generationReport?.generationId === selection.generationId
            ? generationResult?.cases.find((testCase) => testCase === selection.testCase)
            : undefined

    const executionReport = selectedGroup?.executionReport

    const selectedExecutionStatistics = selectedEntry?.executionStatistics

    const selectedExecutionResult =
        selectedGroup && selectedTest && selectedCase
            ? getCaseExecutionResult(
                  selectedGroup.executionResults,
                  selectedTest.testId,
                  selectedCase.caseId,
              )
            : undefined

    const hasExecution = Boolean(executionReport)

    const selectedTestKey =
        selection?.kind === "test" && selectedGroup && selectedTest
            ? getTestSelectionKey(selectedGroup.documentId, selectedTest.testId)
            : null

    const selectedCaseKey =
        selectedGroup && selectedTest && selectedCase && generationReport
            ? getCaseSelectionKey(
                  selectedGroup.documentId,
                  generationReport.generationId,
                  selectedTest.testId,
                  selectedCase.caseId,
              )
            : null

    const objectivesById: ReadonlyMap<string, GenerationObjective> = generationResult
        ? new Map(
              generationResult.objectives.map((objective) => [objective.id, objective] as const),
          )
        : EMPTY_OBJECTIVES_BY_ID

    const selectedAnalysis = selectedDocument ? reports[selectedDocument.id] : undefined

    const cfgReport = getCurrentReport(selectedAnalysis?.cfg, selectedDocument)

    const dataFlowReport = getCurrentReport(selectedAnalysis?.["data-flow"], selectedDocument)

    const hasCFG = Boolean(
        selectedTest && cfgReport?.graphs.some((graph) => graph.testId === selectedTest.testId),
    )

    const hasDataFlow = Boolean(
        selectedTest && dataFlowReport?.tests.some((test) => test.testId === selectedTest.testId),
    )

    const isActiveDocument =
        selectedDocument !== undefined && activeDocumentId === selectedDocument.id

    function toggleDocument(documentId: string) {
        setCollapsedDocumentIds((previous) => {
            const next = new Set(previous)

            if (next.has(documentId)) {
                next.delete(documentId)
            } else {
                next.add(documentId)
            }

            return next
        })
    }

    function toggleTest(documentId: string, testId: string) {
        const key = getTestSelectionKey(documentId, testId)

        setExpandedTestKeys((previous) => {
            const next = new Set(previous)

            if (next.has(key)) {
                next.delete(key)
            } else {
                next.add(key)
            }

            return next
        })
    }

    function expandAll() {
        setCollapsedDocumentIds(new Set())

        setExpandedTestKeys(
            new Set(
                groups.flatMap((group) =>
                    group.tests
                        .filter((entry) => (entry.generation?.cases.length ?? 0) > 0)
                        .map((entry) =>
                            getTestSelectionKey(group.documentId, entry.definition.testId),
                        ),
                ),
            ),
        )
    }

    function collapseAll() {
        setCollapsedDocumentIds(new Set(groups.map((group) => group.documentId)))

        setExpandedTestKeys(new Set())
    }

    function selectTest(documentId: string, testId: string) {
        const entry = groups
            .find((group) => group.documentId === documentId)
            ?.tests.find((item) => item.definition.testId === testId)

        if (!entry) {
            return
        }

        setActiveDocument(documentId)

        setSelection({
            kind: "test",
            documentId,
            test: entry.definition,
        })
    }

    function selectCase(documentId: string, testId: string, caseId: string) {
        const group = groups.find((item) => item.documentId === documentId)

        const entry = group?.tests.find((item) => item.definition.testId === testId)

        const generationId = group?.generationReport?.generationId

        const testCase = entry?.generation?.cases.find((item) => item.caseId === caseId)

        if (!entry || !generationId || !testCase) {
            return
        }

        setActiveDocument(documentId)

        setSelection({
            kind: "case",
            documentId,
            generationId,
            test: entry.definition,
            testCase,
        })
    }

    function openCFG() {
        if (!selectedDocument || !selectedTest || !hasCFG) {
            return
        }

        setActiveDocument(selectedDocument.id)

        setCFGSelectedTest(selectedTest.testId)

        openAnalysisTab("cfg")
    }

    function openDataFlow() {
        if (!selectedDocument || !selectedTest || !hasDataFlow) {
            return
        }

        setActiveDocument(selectedDocument.id)

        setDataFlowSelectedTest(selectedTest.testId)

        openAnalysisTab("data-flow")
    }

    function openTestResults() {
        if (!selectedDocument || !selectedTest || !executionReport) {
            return
        }

        setActiveDocument(selectedDocument.id)

        setResultsSelectedTest(selectedTest.testId)

        setResultsStatusFilter("all")

        setResultsSearchQuery("")

        setExecutionInspection(null)

        setResultsViewMode("execution")

        openAnalysisTab("results")
    }

    function openCaseResults() {
        if (
            !selectedDocument ||
            !selectedTest ||
            !selectedCase ||
            !generationReport ||
            !executionReport
        ) {
            return
        }

        setActiveDocument(selectedDocument.id)

        inspectExecutionCase({
            documentId: selectedDocument.id,
            generationId: generationReport.generationId,
            executionId: executionReport.executionId,
            testId: selectedTest.testId,
            caseId: selectedCase.caseId,
        })

        openAnalysisTab("results")
    }

    return (
        <div className="flex w-full min-w-0 flex-col overflow-hidden">
            <div className="space-y-2 border-b p-2">
                <SearchInput
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search tests and cases..."
                    label="Search tests and cases"
                    disabled={totalTestCount === 0}
                />

                <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Test declarations
                    </span>

                    <div className="flex shrink-0 items-center gap-1">
                        <IconButton
                            icon={ListTree}
                            label="Expand all"
                            disabled={groups.length === 0 || isSearching}
                            onClick={expandAll}
                        />

                        <IconButton
                            icon={ListCollapse}
                            label="Collapse all"
                            disabled={groups.length === 0 || isSearching}
                            onClick={collapseAll}
                        />
                    </div>
                </div>
            </div>

            <GenerationSettings />

            {documents.length === 0 ? (
                <EmptyState
                    icon={FileCode}
                    title="No documents open"
                    description="Open or create a source file to discover its tests."
                    className="min-h-36"
                />
            ) : totalTestCount === 0 ? (
                <EmptyState
                    icon={FlaskConical}
                    title="No tests available"
                    description="Analyze a source document containing test declarations."
                    className="min-h-36"
                />
            ) : filteredGroups.length === 0 ? (
                <EmptyState
                    icon={SearchX}
                    title="No matching results"
                    description="Try searching for a different test, input or generated case."
                    className="min-h-36"
                />
            ) : (
                <div className="py-1">
                    <TestTree
                        groups={filteredGroups}
                        collapsedDocumentIds={collapsedDocumentIds}
                        expandedTestKeys={expandedTestKeys}
                        excludedCasesByDocument={excludedCasesByDocument}
                        selectedTestKey={selectedTestKey}
                        selectedCaseKey={selectedCaseKey}
                        forceExpanded={isSearching}
                        onToggleDocument={toggleDocument}
                        onToggleTest={toggleTest}
                        onTestSelect={selectTest}
                        onCaseSelect={selectCase}
                        onCasesCheckedChange={setCasesSelected}
                    />
                </div>
            )}

            <footer className="space-y-1 border-t px-3 py-2 text-[10px] text-muted-foreground">
                <div className="flex items-center justify-between gap-2">
                    <span>{filteredGroups.length} documents</span>

                    <span className="tabular-nums">
                        {visibleTestCount === totalTestCount
                            ? `${totalTestCount} tests`
                            : `${visibleTestCount} of ${totalTestCount} tests`}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums">
                        {visibleCaseCount === totalCaseCount
                            ? `${totalCaseCount} cases`
                            : `${visibleCaseCount} of ${totalCaseCount} cases`}
                    </span>

                    <span className="tabular-nums">{selectedCaseCount} selected</span>
                </div>
            </footer>

            {selection?.kind === "test" && selectedGroup && selectedTest && (
                <>
                    <TestDetails
                        test={selectedTest}
                        documentName={selectedGroup.documentName}
                        isActiveDocument={isActiveDocument}
                        hasCFG={hasCFG}
                        hasDataFlow={hasDataFlow}
                        onClose={() => setSelection(null)}
                        onOpenCFG={openCFG}
                        onOpenDataFlow={openDataFlow}
                    />

                    {generationReport && generationResult && (
                        <GenerationSummary report={generationReport} result={generationResult} />
                    )}

                    {selectedExecutionStatistics && (
                        <TestExecutionSummary
                            statistics={selectedExecutionStatistics}
                            hasExecution={hasExecution}
                            onOpenResults={openTestResults}
                        />
                    )}
                </>
            )}

            {selection?.kind === "case" && selectedGroup && selectedTest && selectedCase && (
                <>
                    <GeneratedCaseDetails
                        testCase={selectedCase}
                        testName={selectedTest.testName}
                        documentName={selectedGroup.documentName}
                        objectivesById={objectivesById}
                        isActiveDocument={isActiveDocument}
                        onClose={() => setSelection(null)}
                    />

                    <CaseExecutionSummary
                        result={selectedExecutionResult}
                        status={getCaseExecutionStatus(
                            selectedExecutionResult,
                            selectedGroup.requestedCaseKeys,
                            selectedTest.testId,
                            selectedCase.caseId,
                        )}
                        hasExecution={hasExecution}
                        isActiveDocument={isActiveDocument}
                        onOpenResults={openCaseResults}
                    />
                </>
            )}
        </div>
    )
}
