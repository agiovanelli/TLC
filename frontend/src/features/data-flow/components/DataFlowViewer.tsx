// Coordina le viste del flusso dei dati e la selezione delle analisi disponibili.
import { useCallback, useMemo, useState } from "react"

import { Workflow } from "lucide-react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { GraphInspector } from "@/components/graph/GraphInspector"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"
import { useGraphCoverage } from "@/hooks/useGraphCoverage"

import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { searchGraphNodes } from "@/lib/graphUtils"

import { DataFlowToolbar } from "./DataFlowToolbar"
import { DataFlowChainsTable } from "./DataFlowChainsTable"
import { DataFlowBlocksTable } from "./DataFlowBlocksTable"

import {
    createDataFlowModel,
    getDataFlowNodeDetails,
    filterDataFlowChains,
} from "../utils/dataFlowUtils"

import {
    BLOCK_ANALYSIS_OPTIONS,
    createBlockAnalysisRows,
    filterBlockAnalysisRows,
} from "../utils/blockAnalysisUtils"

import type {
    TestDataFlow,
    DataFlowVariable,
    DataFlowBlock,
    BlockAnalysisKind,
} from "@/types/dataFlow"

const EMPTY_TESTS: TestDataFlow[] = []

const EMPTY_VARIABLES: DataFlowVariable[] = []

const EMPTY_BLOCKS: DataFlowBlock[] = []

export function DataFlowViewer() {
    const [blockAnalysisKind, setBlockAnalysisKind] =
        useState<BlockAnalysisKind>("reaching-definitions")
    const { activeDocument, report, currentReport, isStale, hasCurrentReport } =
        useDocumentAnalysis("data-flow")

    const {
        searchQuery,
        direction,
        showMinimap,
        selectedTestId,
        selectedSymbolId,
        viewMode,
        showCoverage,
    } = useViewerPreferencesStore((state) => state.dataFlow)

    const setSearchQuery = useViewerPreferencesStore((state) => state.setDataFlowSearchQuery)

    const setDirection = useViewerPreferencesStore((state) => state.setDataFlowDirection)

    const setShowMinimap = useViewerPreferencesStore((state) => state.setDataFlowShowMinimap)

    const setSelectedTest = useViewerPreferencesStore((state) => state.setDataFlowSelectedTest)

    const setSelectedSymbol = useViewerPreferencesStore((state) => state.setDataFlowSelectedSymbol)

    const setViewMode = useViewerPreferencesStore((state) => state.setDataFlowViewMode)

    const setShowCoverage = useViewerPreferencesStore((state) => state.setDataFlowShowCoverage)

    const tests = currentReport?.tests ?? EMPTY_TESTS

    const selectedTest = tests.find((test) => test.testId === selectedTestId) ?? tests[0]

    const coverage = useGraphCoverage(selectedTest?.testId ?? null, "DEF_USE")

    const variables = selectedTest?.variables ?? EMPTY_VARIABLES

    const blocks = selectedTest?.blocks ?? EMPTY_BLOCKS

    const effectiveSymbolId = variables.some((variable) => variable.symbolId === selectedSymbolId)
        ? selectedSymbolId
        : null

    const graphSymbolId = viewMode === "blocks" ? null : effectiveSymbolId

    const model = useMemo(
        () => createDataFlowModel(selectedTest, graphSymbolId),
        [selectedTest, graphSymbolId],
    )

    const { graph, chainRows } = model

    const coverageAvailable =
        coverage.available && graph.edges.some((edge) => coverage.overlay?.edges.has(edge.id))

    const highlightedNodeIds = useMemo(
        () => (viewMode === "graph" ? searchGraphNodes(graph, searchQuery) : undefined),
        [graph, searchQuery, viewMode],
    )

    const visibleChains = useMemo(
        () => filterDataFlowChains(chainRows, searchQuery),
        [chainRows, searchQuery],
    )

    const blockRows = useMemo(
        () => createBlockAnalysisRows(blocks, model, blockAnalysisKind),
        [blocks, model, blockAnalysisKind],
    )
    const visibleBlocks = filterBlockAnalysisRows(blockRows, searchQuery)
    const analysisDescription = BLOCK_ANALYSIS_OPTIONS.find(
        (option) => option.id === blockAnalysisKind,
    )?.description
    const analysisAvailable = blockRows.some((row) => row.cells.some((cell) => cell !== undefined))

    const getNodeDetails = useCallback(
        (nodeId: string) => getDataFlowNodeDetails(model, nodeId),
        [model],
    )

    const totalCount =
        viewMode === "graph"
            ? graph.nodes.length
            : viewMode === "chains"
              ? chainRows.length
              : blocks.length

    const visibleCount =
        viewMode === "graph"
            ? (highlightedNodeIds?.size ?? graph.nodes.length)
            : viewMode === "chains"
              ? visibleChains.length
              : visibleBlocks.length

    const itemLabel =
        viewMode === "graph" ? "matching nodes" : viewMode === "chains" ? "chains" : "blocks"

    return (
        <AnalysisViewer
            hasDocument={Boolean(activeDocument)}
            hasReport={Boolean(report)}
            isStale={isStale}
            isEmpty={totalCount === 0}
            hasMatchingItems={viewMode === "graph" || visibleCount > 0}

            noDocumentMessage={{
                title: "No document selected",
                description: "Open or create a source file to view its data flow analysis.",
            }}

            noReportMessage={{
                icon: Workflow,
                title: "No data flow analysis available",
                description: "Analyze the source document to discover definitions and uses.",
            }}

            emptyMessage={{
                icon: Workflow,
                title: "No data flow results",
                description: "No results are available for the selected test, variable and view.",
            }}

            noMatchesMessage={{
                title: "No matching results",
                description: "Try changing your search or filters.",
            }}

            toolbar={
                <DataFlowToolbar
                    tests={tests}
                    selectedTestId={selectedTest?.testId ?? null}
                    onTestSelect={setSelectedTest}

                    variables={variables}
                    selectedSymbolId={effectiveSymbolId}
                    onSymbolSelect={setSelectedSymbol}

                    viewMode={viewMode}
                    onViewModeChange={setViewMode}

                    direction={direction}
                    onDirectionChange={setDirection}

                    showMinimap={showMinimap}
                    onShowMinimapChange={setShowMinimap}

                    showCoverage={showCoverage}
                    coverageAvailable={coverageAvailable}
                    onShowCoverageChange={setShowCoverage}

                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}

                    nodeCount={graph.nodes.length}
                    edgeCount={graph.edges.length}

                    chainCount={chainRows.length}
                    blockCount={blocks.length}
                    blockAnalysisKind={blockAnalysisKind}
                    onBlockAnalysisKindChange={setBlockAnalysisKind}

                    disabled={!hasCurrentReport}
                />
            }

            footer={
                <AnalysisFooter
                    documentName={activeDocument?.name ?? ""}
                    visibleCount={visibleCount}
                    totalCount={totalCount}
                    itemLabel={itemLabel}
                />
            }
        >
            {viewMode === "graph" && currentReport && selectedTest && (
                <GraphInspector
                    key={JSON.stringify([currentReport.documentId, selectedTest.testId])}

                    graph={graph}
                    direction={direction}
                    showMinimap={showMinimap}
                    highlightedNodeIds={highlightedNodeIds}
                    getNodeDetails={getNodeDetails}

                    coverageOverlay={
                        showCoverage && coverageAvailable ? coverage.overlay : undefined
                    }
                />
            )}

            {viewMode === "chains" && <DataFlowChainsTable chains={visibleChains} />}

            {viewMode === "blocks" && (
                <>
                    <div className="shrink-0 border-b px-3 py-2 text-xs text-muted-foreground">
                        {analysisDescription}{" "}
                        {analysisAvailable ? "" : "This analysis was not supplied by the compiler."}
                    </div>
                    <DataFlowBlocksTable rows={visibleBlocks} kind={blockAnalysisKind} />
                </>
            )}
        </AnalysisViewer>
    )
}
