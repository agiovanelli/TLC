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
        let cancelled = false

        void layoutGraph(graph, direction)
            .then((layout) => {
                if (!cancelled) {
                    setSnapshot({
                        graph,
                        direction,
                        layout,
                    })
                }
            })
            .catch((error: unknown) => {
                if (!cancelled) {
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
            cancelled = true
        }
    }, [graph, direction])

    const currentSnapshot =
        snapshot?.graph === graph && snapshot.direction === direction ? snapshot : null

    return {
        layout: currentSnapshot?.layout,

        error: currentSnapshot?.error,

        isLoading: currentSnapshot === null,
    }
}
