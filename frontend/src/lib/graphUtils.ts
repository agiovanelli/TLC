// Raccoglie le operazioni comuni per la consultazione dei grafi.
import type { GraphDescriptor } from "@/types/graph"

export function searchGraphNodes(
    graph: GraphDescriptor,
    query: string,
): ReadonlySet<string> | undefined {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
        return undefined
    }

    return new Set(
        graph.nodes
            .filter((node) =>
                [node.id, node.label, node.description ?? ""].some((value) =>
                    value.toLowerCase().includes(normalizedQuery),
                ),
            )
            .map((node) => node.id),
    )
}
