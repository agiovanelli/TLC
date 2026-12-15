import type { ElkNode } from "elkjs/lib/elk-api.js"

import type { GraphDescriptor, GraphDirection, GraphLayout, GraphPosition } from "@/types/graph"

export const GRAPH_NODE_WIDTH = 180
export const GRAPH_NODE_HEIGHT = 64

async function executeLayout(input: ElkNode, signal?: AbortSignal): Promise<ElkNode> {
    signal?.throwIfAborted()

    // Il motore di layout viene caricato solo quando richiesto.
    const [{ default: ELK }, { default: workerUrl }] = await Promise.all([
        import("elkjs/lib/elk-api.js"),
        import("elkjs/lib/elk-worker.min.js?url"),
    ])

    signal?.throwIfAborted()

    const worker = new Worker(workerUrl)

    return new Promise<ElkNode>((resolve, reject) => {
        let settled = false

        // Il worker appartiene a una singola elaborazione e viene sempre terminato.
        function cleanup() {
            signal?.removeEventListener("abort", onAbort)
            worker.removeEventListener("error", onError)
            worker.removeEventListener("messageerror", onMessageError)
            worker.terminate()
        }

        function fail(error: unknown) {
            if (settled) return
            settled = true
            cleanup()
            reject(error)
        }

        function onAbort() {
            fail(signal?.reason ?? new DOMException("Layout cancelled.", "AbortError"))
        }

        function onError(event: ErrorEvent) {
            fail(new Error(event.message || "Unable to start the graph layout worker."))
        }

        function onMessageError() {
            fail(new Error("Unable to read the graph layout worker response."))
        }

        signal?.addEventListener("abort", onAbort, { once: true })
        worker.addEventListener("error", onError)
        worker.addEventListener("messageerror", onMessageError)

        if (signal?.aborted) {
            onAbort()
            return
        }

        try {
            const elk = new ELK({ workerFactory: () => worker })

            void elk.layout(input).then((result) => {
                if (settled) return
                settled = true
                cleanup()
                resolve(result)
            }, fail)
        } catch (error) {
            fail(error)
        }
    })
}

export async function layoutGraph(
    graph: GraphDescriptor,
    direction: GraphDirection,
    signal?: AbortSignal,
): Promise<GraphLayout> {
    signal?.throwIfAborted()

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

    if (graph.nodes.length === 0) {
        return { positions: {} }
    }

    const input: ElkNode = {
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
    }

    const result = await executeLayout(input, signal)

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
