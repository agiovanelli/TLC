import { useCallback, useMemo } from "react"

import { GitFork } from "lucide-react"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { GraphInspector } from "@/components/graph/GraphInspector"
import { GraphToolbar } from "@/components/graph/GraphToolbar"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"

import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { searchGraphNodes } from "@/lib/graphUtils"

import { createASTGraphModel, getASTNodeDetails } from "../utils/astUtils"

export function ASTViewer() {
    const { activeDocument, report, currentReport, isStale, hasCurrentReport } =
        useDocumentAnalysis("ast")

    const { searchQuery, direction, showMinimap } = useViewerPreferencesStore((state) => state.ast)

    const setSearchQuery = useViewerPreferencesStore((state) => state.setASTSearchQuery)

    const setDirection = useViewerPreferencesStore((state) => state.setASTDirection)

    const setShowMinimap = useViewerPreferencesStore((state) => state.setASTShowMinimap)

    const model = useMemo(() => createASTGraphModel(currentReport?.root), [currentReport?.root])

    const { graph } = model

    const highlightedNodeIds = useMemo(
        () => searchGraphNodes(graph, searchQuery),
        [graph, searchQuery],
    )

    const getNodeDetails = useCallback(
        (nodeId: string) => getASTNodeDetails(model, nodeId),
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
                description: "Open or create a source file to view its abstract syntax tree.",
            }}

            noReportMessage={{
                icon: GitFork,
                title: "No abstract syntax tree available",
                description: "Analyze the source document to generate its AST.",
            }}

            emptyMessage={{
                icon: GitFork,
                title: "Empty abstract syntax tree",
                description: "The syntactic analysis returned no AST nodes.",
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
                />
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
            {currentReport && (
                <GraphInspector
                    key={currentReport.documentId}
                    graph={graph}
                    direction={direction}
                    showMinimap={showMinimap}
                    highlightedNodeIds={highlightedNodeIds}
                    getNodeDetails={getNodeDetails}
                />
            )}
        </AnalysisViewer>
    )
}
