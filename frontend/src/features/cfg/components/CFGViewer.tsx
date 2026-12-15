// Mostra il grafo del test selezionato e la copertura compatibile, se disponibile.
import { AnalysisSeparator } from "@/components/analysis/AnalysisSeparator"

import { useCallback, useMemo } from "react"

import { GitBranch } from "lucide-react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"
import { TestSelector } from "@/components/analysis/TestSelector"

import { GraphInspector } from "@/components/graph/GraphInspector"
import { GraphToolbar } from "@/components/graph/GraphToolbar"
import { GraphCoverageControl } from "@/components/graph/GraphCoverageControl"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"
import { useGraphCoverage } from "@/hooks/useGraphCoverage"

import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { searchGraphNodes } from "@/lib/graphUtils"

import { createCFGGraphModel, getCFGNodeDetails } from "../utils/cfgUtils"

import type { ControlFlowGraph } from "@/types/cfg"

const EMPTY_CFG_GRAPHS: ControlFlowGraph[] = []

export function CFGViewer() {
    const { activeDocument, report, currentReport, isStale, hasCurrentReport } =
        useDocumentAnalysis("cfg")

    const { searchQuery, direction, showMinimap, selectedTestId, showCoverage } =
        useViewerPreferencesStore((state) => state.cfg)

    const setSearchQuery = useViewerPreferencesStore((state) => state.setCFGSearchQuery)

    const setDirection = useViewerPreferencesStore((state) => state.setCFGDirection)

    const setShowMinimap = useViewerPreferencesStore((state) => state.setCFGShowMinimap)

    const setSelectedTest = useViewerPreferencesStore((state) => state.setCFGSelectedTest)

    const setShowCoverage = useViewerPreferencesStore((state) => state.setCFGShowCoverage)

    const graphs = currentReport?.graphs ?? EMPTY_CFG_GRAPHS

    const selectedCFG = graphs.find((graph) => graph.testId === selectedTestId) ?? graphs[0]

    const effectiveTestId = selectedCFG?.testId ?? null

    const coverage = useGraphCoverage(effectiveTestId, "BRANCH")

    const model = useMemo(() => createCFGGraphModel(selectedCFG), [selectedCFG])

    const { graph } = model

    const coverageAvailable =
        coverage.available && graph.edges.some((edge) => coverage.overlay?.edges.has(edge.id))

    const highlightedNodeIds = useMemo(
        () => searchGraphNodes(graph, searchQuery),
        [graph, searchQuery],
    )

    const getNodeDetails = useCallback(
        (nodeId: string) => getCFGNodeDetails(model, nodeId),
        [model],
    )

    const matchingCount = highlightedNodeIds?.size ?? graph.nodes.length

    return (
        <AnalysisViewer
            hasDocument={Boolean(activeDocument)}
            hasReport={Boolean(report)}
            isStale={isStale}
            isEmpty={graph.nodes.length === 0}

            noDocumentMessage={{
                title: "No document selected",
                description: "Open or create a source file to view its control flow graph.",
            }}

            noReportMessage={{
                icon: GitBranch,
                title: "No control flow graph available",
                description: "Analyze the source document to generate its CFG.",
            }}

            emptyMessage={{
                icon: GitBranch,
                title: "No control flow nodes available",
                description: "The selected test does not contain a control flow graph.",
            }}

            toolbar={
                <GraphToolbar
                    nodeCount={graph.nodes.length}
                    edgeCount={graph.edges.length}
                    direction={direction}
                    onDirectionChange={setDirection}
                    showMinimap={showMinimap}
                    onShowMinimapChange={setShowMinimap}
                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}
                    disabled={!hasCurrentReport || graph.nodes.length === 0}
                >
                    <AnalysisSeparator />

                    <GraphCoverageControl
                        enabled={showCoverage}
                        available={coverageAvailable}
                        onChange={setShowCoverage}
                    />

                    <AnalysisSeparator />

                    <TestSelector
                        tests={graphs}
                        selectedTestId={effectiveTestId}
                        onSelect={setSelectedTest}
                        disabled={!hasCurrentReport}
                    />
                </GraphToolbar>
            }

            footer={
                <AnalysisFooter
                    documentName={activeDocument?.name ?? ""}
                    visibleCount={matchingCount}
                    totalCount={graph.nodes.length}
                    itemLabel="matching nodes"
                />
            }
        >
            {currentReport && selectedCFG && (
                <GraphInspector
                    key={JSON.stringify([currentReport.documentId, selectedCFG.testId])}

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
        </AnalysisViewer>
    )
}
