import type {
    TestDataFlow,
    DataFlowVariable,
    DataFlowOccurrence,
    DefUseChain,
} from "@/types/dataFlow"

import type { GraphDescriptor, GraphNodeDescriptor } from "@/types/graph"

import type { GraphNodeDetailsDescriptor, GraphRelatedNode } from "@/types/graphDetails"

export interface DataFlowChainRow {
    id: string

    variable: DataFlowVariable

    definition: DataFlowOccurrence

    use: DataFlowOccurrence
}

export interface DataFlowModel {
    graph: GraphDescriptor

    variablesById: ReadonlyMap<string, DataFlowVariable>

    occurrencesById: ReadonlyMap<string, DataFlowOccurrence>

    descriptorsById: ReadonlyMap<string, GraphNodeDescriptor>

    incomingChains: ReadonlyMap<string, DefUseChain[]>

    outgoingChains: ReadonlyMap<string, DefUseChain[]>

    chainRows: DataFlowChainRow[]
}

export function createDataFlowModel(
    data: TestDataFlow | undefined,
    symbolId: string | null,
): DataFlowModel {
    const variablesById = new Map(
        (data?.variables ?? []).map((variable) => [variable.symbolId, variable] as const),
    )

    const occurrencesById = new Map<string, DataFlowOccurrence>()

    const descriptorsById = new Map<string, GraphNodeDescriptor>()

    const incomingChains = new Map<string, DefUseChain[]>()

    const outgoingChains = new Map<string, DefUseChain[]>()

    const chainRows: DataFlowChainRow[] = []

    const graph: GraphDescriptor = {
        nodes: [],
        edges: [],
    }

    for (const occurrence of data?.occurrences ?? []) {
        // Preserve the full index for block analysis.
        occurrencesById.set(occurrence.id, occurrence)

        if (symbolId !== null && occurrence.symbolId !== symbolId) {
            continue
        }

        const variable = variablesById.get(occurrence.symbolId)

        if (!variable) {
            continue
        }

        const isDefinition = occurrence.kind === "DEFINITION"

        const descriptor: GraphNodeDescriptor = {
            id: occurrence.id,

            label: `${isDefinition ? "DEF" : "USE"} ` + variable.name,

            description: occurrence.text,

            tone: isDefinition ? "success" : "statement",

            range: occurrence.range,
        }

        descriptorsById.set(occurrence.id, descriptor)

        incomingChains.set(occurrence.id, [])

        outgoingChains.set(occurrence.id, [])

        graph.nodes.push(descriptor)
    }

    for (const chain of data?.chains ?? []) {
        if (symbolId !== null && chain.symbolId !== symbolId) {
            continue
        }

        const definition = occurrencesById.get(chain.definitionId)

        const use = occurrencesById.get(chain.useId)

        const variable = variablesById.get(chain.symbolId)

        if (
            !definition ||
            !use ||
            !variable ||
            definition.kind !== "DEFINITION" ||
            use.kind !== "USE" ||
            definition.symbolId !== chain.symbolId ||
            use.symbolId !== chain.symbolId ||
            !descriptorsById.has(definition.id) ||
            !descriptorsById.has(use.id)
        ) {
            continue
        }

        graph.edges.push({
            id: chain.id,

            source: definition.id,

            target: use.id,
        })

        outgoingChains.get(definition.id)?.push(chain)

        incomingChains.get(use.id)?.push(chain)

        chainRows.push({
            id: chain.id,

            variable,

            definition,

            use,
        })
    }

    return {
        graph,
        variablesById,
        occurrencesById,
        descriptorsById,
        incomingChains,
        outgoingChains,
        chainRows,
    }
}

function createRelatedNodes(
    model: DataFlowModel,
    occurrenceIds: readonly string[],
): GraphRelatedNode[] {
    const nodes: GraphRelatedNode[] = []

    for (const id of new Set(occurrenceIds)) {
        const descriptor = model.descriptorsById.get(id)

        if (descriptor) {
            nodes.push({
                id: descriptor.id,

                label: descriptor.label,

                description: descriptor.description,
            })
        }
    }

    return nodes
}

export function getDataFlowNodeDetails(
    model: DataFlowModel,
    nodeId: string,
): GraphNodeDetailsDescriptor | undefined {
    const occurrence = model.occurrencesById.get(nodeId)

    const descriptor = model.descriptorsById.get(nodeId)

    if (!occurrence || !descriptor) {
        return undefined
    }

    const variable = model.variablesById.get(occurrence.symbolId)

    const isDefinition = occurrence.kind === "DEFINITION"

    const chains = isDefinition
        ? (model.outgoingChains.get(nodeId) ?? [])
        : (model.incomingChains.get(nodeId) ?? [])

    const relatedNodes = createRelatedNodes(
        model,

        chains.map((chain) => (isDefinition ? chain.useId : chain.definitionId)),
    )

    return {
        node: descriptor,

        propertySections: [
            {
                id: "properties",

                title: "Properties",

                properties: [
                    {
                        label: "ID",
                        value: occurrence.id,
                    },
                    {
                        label: "Kind",
                        value: occurrence.kind,
                    },
                    {
                        label: "Variable",
                        value: variable?.name ?? occurrence.symbolId,
                    },
                    {
                        label: "Scope",
                        value: variable?.scopeName ?? "Unknown",
                    },
                    {
                        label: "Block",
                        value: occurrence.blockId,
                    },
                ],
            },
            {
                id: "instruction",

                title: "Instruction",

                properties: [
                    {
                        label: "Source",
                        value: occurrence.text,
                    },
                ],
            },
        ],

        relationSections: [
            {
                id: "relations",

                title: isDefinition ? "Reached uses" : "Reaching definitions",

                nodes: relatedNodes,
            },
        ],
    }
}

export function filterDataFlowChains(rows: DataFlowChainRow[], query: string): DataFlowChainRow[] {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
        return rows
    }

    return rows.filter((row) =>
        [
            row.id,
            row.variable.name,
            row.variable.scopeName,
            row.definition.id,
            row.definition.blockId,
            row.definition.text,
            row.use.id,
            row.use.blockId,
            row.use.text,
        ].some((value) => value.toLowerCase().includes(normalizedQuery)),
    )
}
