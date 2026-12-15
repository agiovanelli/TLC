// Gestisce la vista espansa dell’albero e la ricerca senza modificare il report originale.
import { AnalysisSeparator } from "@/components/analysis/AnalysisSeparator"

import { useCallback, useMemo, useState } from "react"

import { GitFork, ListTree, ListCollapse } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"

import { AnalysisViewer } from "@/components/analysis/AnalysisViewer"
import { AnalysisFooter } from "@/components/analysis/AnalysisFooter"

import { GraphInspector } from "@/components/graph/GraphInspector"
import { GraphToolbar } from "@/components/graph/GraphToolbar"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"

import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { searchGraphNodes } from "@/lib/graphUtils"

import {
    createASTGraphModel,
    getASTNodeDetails,
    getASTDescendantCounts,
    getASTSearchExpandedIds,
    expandASTAncestors,
    createVisibleASTGraph,
    type ASTGraphModel,
} from "../utils/astUtils"

const EMPTY_COLLAPSED_IDS: ReadonlySet<string> = new Set()

interface CollapseSnapshot {
    model: ASTGraphModel
    ids: ReadonlySet<string>
}

export function ASTViewer() {
    const { activeDocument, report, currentReport, isStale, hasCurrentReport } =
        useDocumentAnalysis("ast")

    const { searchQuery, direction, showMinimap } = useViewerPreferencesStore((state) => state.ast)

    const setSearchQuery = useViewerPreferencesStore((state) => state.setASTSearchQuery)

    const setDirection = useViewerPreferencesStore((state) => state.setASTDirection)

    const setShowMinimap = useViewerPreferencesStore((state) => state.setASTShowMinimap)

    const model = useMemo(() => createASTGraphModel(currentReport?.root), [currentReport?.root])

    const { graph } = model
    const [collapseSnapshot, setCollapseSnapshot] = useState<CollapseSnapshot | null>(null)
    const collapsedIds =
        collapseSnapshot?.model === model ? collapseSnapshot.ids : EMPTY_COLLAPSED_IDS

    const descendantCounts = useMemo(() => getASTDescendantCounts(model), [model])

    const highlightedNodeIds = useMemo(
        () => searchGraphNodes(graph, searchQuery),
        [graph, searchQuery],
    )

    const isSearching = highlightedNodeIds !== undefined

    const searchExpandedIds = useMemo(
        () => getASTSearchExpandedIds(model, highlightedNodeIds),
        [model, highlightedNodeIds],
    )

    const visibleGraph = useMemo(
        () => createVisibleASTGraph(model, descendantCounts, collapsedIds, searchExpandedIds),
        [model, descendantCounts, collapsedIds, searchExpandedIds],
    )

    function setAllCollapsed(collapsed: boolean) {
        setCollapseSnapshot({
            model,
            ids: collapsed ? new Set(descendantCounts.keys()) : EMPTY_COLLAPSED_IDS,
        })
    }

    function toggleSubtree(nodeId: string) {
        if (isSearching || !descendantCounts.has(nodeId)) {
            return
        }

        setCollapseSnapshot((previous) => {
            const ids = new Set(previous?.model === model ? previous.ids : EMPTY_COLLAPSED_IDS)
            if (ids.has(nodeId)) {
                ids.delete(nodeId)
            } else {
                ids.add(nodeId)
            }
            return { model, ids }
        })
    }

    function revealNode(nodeId: string): boolean {
        if (!model.nodesById.has(nodeId)) {
            return false
        }

        setCollapseSnapshot((previous) => ({
            model,
            ids: expandASTAncestors(
                model,
                previous?.model === model ? previous.ids : EMPTY_COLLAPSED_IDS,
                nodeId,
            ),
        }))
        return true
    }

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
                    nodeCount={visibleGraph.nodes.length}
                    edgeCount={visibleGraph.edges.length}

                    direction={direction}
                    onDirectionChange={setDirection}

                    showMinimap={showMinimap}
                    onShowMinimapChange={setShowMinimap}

                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}

                    disabled={!hasCurrentReport || graph.nodes.length === 0}
                >
                    <AnalysisSeparator />
                    <IconButton
                        icon={ListTree}
                        label="Expand all subtrees"
                        tooltip={
                            isSearching ? "Clear search to expand manually" : "Expand all subtrees"
                        }
                        disabled={!hasCurrentReport || isSearching || collapsedIds.size === 0}
                        onClick={() => setAllCollapsed(false)}
                    />
                    <IconButton
                        icon={ListCollapse}
                        label="Collapse all subtrees"
                        tooltip={
                            isSearching
                                ? "Clear search to collapse manually"
                                : "Collapse all subtrees"
                        }
                        disabled={
                            !hasCurrentReport ||
                            isSearching ||
                            descendantCounts.size === 0 ||
                            collapsedIds.size === descendantCounts.size
                        }
                        onClick={() => setAllCollapsed(true)}
                    />
                    {isSearching && (
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                            Search expands matches
                        </span>
                    )}
                </GraphToolbar>
            }

            footer={
                <AnalysisFooter
                    documentName={activeDocument?.name ?? ""}
                    visibleCount={isSearching ? matchingCount : visibleGraph.nodes.length}
                    totalCount={graph.nodes.length}
                    itemLabel={isSearching ? "matching nodes" : "visible nodes"}
                />
            }
        >
            {currentReport && (
                <GraphInspector
                    key={currentReport.documentId}
                    graph={visibleGraph}
                    selectionScope={graph}
                    onToggleSubtree={isSearching ? undefined : toggleSubtree}
                    onRevealNode={revealNode}
                    direction={direction}
                    showMinimap={showMinimap}
                    highlightedNodeIds={highlightedNodeIds}
                    getNodeDetails={getNodeDetails}
                />
            )}
        </AnalysisViewer>
    )
}
