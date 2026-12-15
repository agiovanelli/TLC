// Adatta il modello del grafo a React Flow e gestisce le interazioni con la visualizzazione.
import { useCallback, useMemo } from "react"

import {
    ReactFlow,
    Background,
    BackgroundVariant,
    Controls,
    MiniMap,
    MarkerType,
} from "@xyflow/react"

import type { Edge, NodeTypes, OnNodesChange } from "@xyflow/react"

import "@xyflow/react/dist/style.css"

import { LoaderCircle, CircleAlert } from "lucide-react"

import { EmptyState } from "@/components/common/EmptyState"

import { useTheme } from "@/hooks/useTheme"
import { useGraphLayout } from "@/hooks/useGraphLayout"

import { GraphNode, type GraphFlowNode } from "./GraphNode"
import { GraphViewportFocus } from "./GraphViewportFocus"

import type { GraphCoverageOverlay } from "@/types/graphCoverage"

import type {
    GraphDescriptor,
    GraphDirection,
    GraphNodeDescriptor,
    GraphEdgeTone,
    GraphFocusRequest,
} from "@/types/graph"

const nodeTypes: NodeTypes = {
    "analysis-node": GraphNode,
}

const edgeColors: Record<GraphEdgeTone, string> = {
    default: "var(--muted-foreground)",
    success: "var(--success)",
    error: "var(--error)",
    loop: "var(--primary)",
}

interface GraphCanvasProps {
    graph: GraphDescriptor
    direction: GraphDirection
    showMinimap?: boolean
    selectedNodeId?: string | null
    highlightedNodeIds?: ReadonlySet<string>
    focusRequest?: GraphFocusRequest | null
    onNodeSelect?: (node: GraphNodeDescriptor | null) => void
    onNodeNavigate?: (node: GraphNodeDescriptor) => void
    coverageOverlay?: GraphCoverageOverlay
    onToggleSubtree?: (nodeId: string) => void
}

export function GraphCanvas({
    graph,
    direction,
    showMinimap = true,
    selectedNodeId,
    highlightedNodeIds,
    focusRequest = null,
    onNodeSelect,
    onNodeNavigate,
    coverageOverlay,
    onToggleSubtree,
}: GraphCanvasProps) {
    const { resolvedTheme } = useTheme()

    const { layout, error, isLoading } = useGraphLayout(graph, direction)

    const nodes = useMemo<GraphFlowNode[]>(
        () =>
            graph.nodes.map((descriptor) => ({
                id: descriptor.id,

                type: "analysis-node",

                position: layout?.positions[descriptor.id] ?? {
                    x: 0,
                    y: 0,
                },

                selected: descriptor.id === selectedNodeId,

                draggable: false,

                connectable: false,

                deletable: false,

                data: {
                    descriptor,
                    direction,
                    onToggleSubtree,

                    highlighted: highlightedNodeIds?.has(descriptor.id) ?? false,

                    dimmed:
                        highlightedNodeIds !== undefined && !highlightedNodeIds.has(descriptor.id),
                },
            })),
        [graph, layout, direction, selectedNodeId, highlightedNodeIds, onToggleSubtree],
    )

    const edges: Edge[] = graph.edges.map((edge) => {
        const tone = edge.tone ?? "default"

        const coverageStatus = coverageOverlay?.edges.get(edge.id)

        const staticColor = edgeColors[tone]

        const color =
            coverageStatus === "covered"
                ? "var(--success)"
                : coverageStatus === "uncovered"
                  ? "var(--error)"
                  : coverageOverlay
                    ? "var(--muted-foreground)"
                    : staticColor

        const strokeWidth = coverageStatus ? 2.5 : 1.5

        const strokeDasharray =
            coverageStatus === "uncovered"
                ? "5 3"
                : coverageStatus === "covered"
                  ? undefined
                  : tone === "loop"
                    ? "6 4"
                    : undefined

        const label =
            coverageStatus === "covered"
                ? `${edge.label ?? ""} ✓`.trim()
                : coverageStatus === "uncovered"
                  ? `${edge.label ?? ""} ×`.trim()
                  : edge.label

        return {
            id: edge.id,

            source: edge.source,
            target: edge.target,

            label,

            type: "smoothstep",

            selectable: false,
            deletable: false,
            reconnectable: false,

            markerEnd: {
                type: MarkerType.ArrowClosed,
                color,
            },

            style: {
                stroke: color,
                strokeWidth,
                strokeDasharray,
            },

            labelStyle: {
                fill: color,
                fontSize: 10,
                fontWeight: 600,
            },

            labelBgStyle: {
                fill: "var(--background)",
            },
        }
    })

    const handleNodesChange: OnNodesChange<GraphFlowNode> = useCallback(
        (changes) => {
            const selectionChanges = changes.getByType("select")

            for (const change of selectionChanges) {
                if (change.type !== "select" || !change.selected) {
                    continue
                }

                const node = graph.nodes.find((item) => item.id === change.id)

                if (node) {
                    onNodeSelect?.(node)

                    return
                }
            }

            const wasDeselected = selectionChanges.some(
                (change) =>
                    change.type === "select" && change.id === selectedNodeId && !change.selected,
            )

            if (wasDeselected) {
                onNodeSelect?.(null)
            }
        },
        [graph.nodes, onNodeSelect, selectedNodeId],
    )

    if (isLoading) {
        return (
            <EmptyState
                icon={LoaderCircle}
                title="Calculating graph layout"
                description="Arranging nodes and connections."
                iconClassName="animate-spin"
            />
        )
    }

    if (error || !layout) {
        return (
            <EmptyState
                icon={CircleAlert}
                title="Unable to display graph"
                description={error}
                iconColor="text-error"
            />
        )
    }

    return (
        <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden bg-workspace">
            <ReactFlow<GraphFlowNode, Edge>
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={handleNodesChange}
                forceColorMode={resolvedTheme}
                fitView
                fitViewOptions={{
                    padding: "20%",
                    maxZoom: 1.25,
                }}
                minZoom={0.05}
                maxZoom={3}
                nodesDraggable={false}
                nodesConnectable={false}
                edgesReconnectable={false}
                deleteKeyCode={null}
                multiSelectionKeyCode={null}
                selectionKeyCode={null}
                onPaneClick={() => onNodeSelect?.(null)}
                onNodeClick={(_, node) => onNodeSelect?.(node.data.descriptor)}
                onNodeDoubleClick={(_, node) => onNodeNavigate?.(node.data.descriptor)}
                zoomOnDoubleClick={false}
                proOptions={{
                    hideAttribution: false,
                }}
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={20}
                    size={1}
                    color="var(--border)"
                />

                <Controls showInteractive={false} />

                {showMinimap && (
                    <MiniMap
                        pannable
                        zoomable
                        nodeColor="var(--primary)"
                        nodeBorderRadius={4}
                        position="bottom-right"
                    />
                )}

                <GraphViewportFocus request={focusRequest} />
            </ReactFlow>
        </div>
    )
}
