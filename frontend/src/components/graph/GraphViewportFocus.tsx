// Centra il viewport sul nodo richiesto quando la visualizzazione è pronta.
import { useEffect, useRef } from "react"

import { useNodesInitialized, useReactFlow } from "@xyflow/react"

import type { Edge } from "@xyflow/react"

import type { GraphFlowNode } from "./GraphNode"

import { GRAPH_NODE_WIDTH, GRAPH_NODE_HEIGHT } from "@/lib/graphLayout"

import type { GraphFocusRequest } from "@/types/graph"

interface GraphViewportFocusProps {
    request: GraphFocusRequest | null
}

export function GraphViewportFocus({ request }: GraphViewportFocusProps) {
    const reactFlow = useReactFlow<GraphFlowNode, Edge>()

    const nodesInitialized = useNodesInitialized()

    const handledRequest = useRef<GraphFocusRequest | null>(null)

    useEffect(() => {
        if (
            !request ||
            !nodesInitialized ||
            !reactFlow.viewportInitialized ||
            handledRequest.current === request
        ) {
            return
        }

        const node = reactFlow.getNode(request.nodeId)

        if (!node) {
            return
        }

        const width = node.measured?.width ?? GRAPH_NODE_WIDTH

        const height = node.measured?.height ?? GRAPH_NODE_HEIGHT

        handledRequest.current = request

        void reactFlow.setCenter(node.position.x + width / 2, node.position.y + height / 2, {
            zoom: Math.max(reactFlow.getZoom(), 0.8),
            duration: 250,
        })
    }, [request, nodesInitialized, reactFlow])

    return null
}
