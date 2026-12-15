// Coordina la selezione dei nodi, i dettagli e la navigazione nel grafo.
import { useCallback, useMemo, useState } from "react"

import { GraphCanvas } from "./GraphCanvas"
import { GraphNodeDetails } from "./GraphNodeDetails"

import { revealSourceRange } from "@/services/editorService"

import type { GraphCoverageOverlay } from "@/types/graphCoverage"

import type {
    GraphDescriptor,
    GraphDirection,
    GraphNodeDescriptor,
    GraphFocusRequest,
} from "@/types/graph"

import type { GraphNodeDetailsDescriptor } from "@/types/graphDetails"

interface GraphInspectorProps {
    graph: GraphDescriptor
    direction: GraphDirection
    showMinimap: boolean
    highlightedNodeIds?: ReadonlySet<string>
    getNodeDetails: (nodeId: string) => GraphNodeDetailsDescriptor | undefined
    coverageOverlay?: GraphCoverageOverlay
    selectionScope?: GraphDescriptor
    onToggleSubtree?: (nodeId: string) => void
    onRevealNode?: (nodeId: string) => boolean
}

interface GraphSelection {
    graph: GraphDescriptor
    nodeId: string
    focusRequest: GraphFocusRequest | null
}

export function GraphInspector({
    graph,
    direction,
    showMinimap,
    highlightedNodeIds,
    getNodeDetails,
    coverageOverlay,
    selectionScope = graph,
    onToggleSubtree,
    onRevealNode,
}: GraphInspectorProps) {
    const [selection, setSelection] = useState<GraphSelection | null>(null)

    const nodeIds = useMemo(() => new Set(graph.nodes.map((node) => node.id)), [graph.nodes])

    const validSelection =
        selection?.graph === selectionScope && nodeIds.has(selection.nodeId) ? selection : null

    const selectedNodeId = validSelection?.nodeId ?? null

    const details = useMemo(
        () => (selectedNodeId !== null ? getNodeDetails(selectedNodeId) : undefined),
        [selectedNodeId, getNodeDetails],
    )

    const selectNode = useCallback(
        (nodeId: string | null, shouldFocus = false) => {
            if (
                nodeId === null ||
                (!nodeIds.has(nodeId) && !(shouldFocus && onRevealNode?.(nodeId)))
            ) {
                setSelection(null)

                return
            }

            setSelection((previous) => {
                if (
                    !shouldFocus &&
                    previous?.graph === selectionScope &&
                    previous.nodeId === nodeId
                ) {
                    return previous
                }

                return {
                    graph: selectionScope,

                    nodeId,

                    focusRequest: shouldFocus ? { nodeId } : null,
                }
            })
        },
        [selectionScope, nodeIds, onRevealNode],
    )

    const handleNodeSelect = useCallback(
        (node: GraphNodeDescriptor | null) => {
            selectNode(node?.id ?? null)
        },
        [selectNode],
    )

    function handleNodeNavigate(node: GraphNodeDescriptor) {
        if (node.range) {
            revealSourceRange(node.range)
        }
    }

    return (
        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
            <GraphCanvas
                graph={graph}
                direction={direction}
                showMinimap={showMinimap}
                selectedNodeId={selectedNodeId}
                highlightedNodeIds={highlightedNodeIds}
                focusRequest={validSelection?.focusRequest ?? null}
                onNodeSelect={handleNodeSelect}
                onNodeNavigate={handleNodeNavigate}
                coverageOverlay={coverageOverlay}
                onToggleSubtree={
                    onToggleSubtree
                        ? (nodeId) => {
                              selectNode(nodeId)
                              onToggleSubtree(nodeId)
                          }
                        : undefined
                }
            />

            {details && (
                <GraphNodeDetails
                    details={details}
                    onClose={() => selectNode(null)}
                    onNodeSelect={(nodeId) => selectNode(nodeId, true)}
                    className="max-w-[45%]"
                />
            )}
        </div>
    )
}
