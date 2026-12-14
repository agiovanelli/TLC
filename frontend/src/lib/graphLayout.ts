import ELK from "elkjs/lib/elk.bundled.js"

import type { GraphDescriptor, GraphDirection, GraphLayout, GraphPosition } from "@/types/graph"

export const GRAPH_NODE_WIDTH = 180
export const GRAPH_NODE_HEIGHT = 64

const elk = new ELK()

export async function layoutGraph(
    graph: GraphDescriptor,
    direction: GraphDirection,
): Promise<GraphLayout> {
    const nodeIds = new Set(graph.nodes.map((node) => node.id))

    if (nodeIds.size !== graph.nodes.length) {
        throw new Error("The graph contains duplicate node IDs.")
    }

    const edgeIds = new Set(graph.edges.map((edge) => edge.id))

    if (edgeIds.size !== graph.edges.length) {
        throw new Error("The graph contains duplicate edge IDs.")
    }

    for (const edge of graph.edges) {
        if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
            throw new Error(`Edge ${edge.id} references an unknown node.`)
        }
    }

    const result = await elk.layout({
        id: "graph-root",

        layoutOptions: {
            "elk.algorithm": "layered",
            "elk.direction": direction,

            "elk.spacing.nodeNode": "40",

            "elk.layered.spacing.nodeNodeBetweenLayers": "70",

            "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",

            "elk.padding": "[top=30,left=30,bottom=30,right=30]",
        },

        children: graph.nodes.map((node) => ({
            id: node.id,
            width: GRAPH_NODE_WIDTH,
            height: GRAPH_NODE_HEIGHT,
        })),

        edges: graph.edges.map((edge) => ({
            id: edge.id,
            sources: [edge.source],
            targets: [edge.target],
        })),
    })

    const positions: Record<string, GraphPosition> = Object.fromEntries(
        (result.children ?? []).map((node) => [
            node.id,
            {
                x: node.x ?? 0,
                y: node.y ?? 0,
            },
        ]),
    )

    return {
        positions,
    }
}
