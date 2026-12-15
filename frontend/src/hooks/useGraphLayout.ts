import { useEffect, useState } from "react"

import { layoutGraph } from "@/lib/graphLayout"

import type { GraphDescriptor, GraphDirection, GraphLayout } from "@/types/graph"

interface LayoutSnapshot {
    graph: GraphDescriptor
    direction: GraphDirection
    layout?: GraphLayout
    error?: string
}

export function useGraphLayout(graph: GraphDescriptor, direction: GraphDirection) {
    const [snapshot, setSnapshot] = useState<LayoutSnapshot | null>(null)

    useEffect(() => {
        // Interrompe i calcoli non più necessari quando cambia il grafo.
        const controller = new AbortController()

        void layoutGraph(graph, direction, controller.signal)
            .then((layout) => {
                if (!controller.signal.aborted) {
                    setSnapshot({
                        graph,
                        direction,
                        layout,
                    })
                }
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    setSnapshot({
                        graph,
                        direction,
                        error:
                            error instanceof Error
                                ? error.message
                                : "Unable to calculate graph layout.",
                    })
                }
            })

        return () => {
            controller.abort()
        }
    }, [graph, direction])

    // Mostra solo il layout relativo al grafo e alla direzione correnti.
    const currentSnapshot =
        snapshot?.graph === graph && snapshot.direction === direction ? snapshot : null

    return {
        layout: currentSnapshot?.layout,

        error: currentSnapshot?.error,

        isLoading: currentSnapshot === null,
    }
}
