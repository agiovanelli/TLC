// Adatta i blocchi e le transizioni del CFG al modello grafico condiviso.
import type { CFGNode, CFGEdge, CFGEdgeKind, ControlFlowGraph } from "@/types/cfg"

import type {
    GraphDescriptor,
    GraphNodeDescriptor,
    GraphNodeTone,
    GraphEdgeTone,
} from "@/types/graph"

import type {
    GraphNodeDetailsDescriptor,
    GraphPropertySection,
    GraphRelatedNode,
} from "@/types/graphDetails"

export interface CFGGraphModel {
    graph: GraphDescriptor

    nodesById: ReadonlyMap<string, CFGNode>

    descriptorsById: ReadonlyMap<string, GraphNodeDescriptor>

    incomingEdges: ReadonlyMap<string, CFGEdge[]>

    outgoingEdges: ReadonlyMap<string, CFGEdge[]>
}

const EMPTY_CFG_MODEL: CFGGraphModel = {
    graph: {
        nodes: [],
        edges: [],
    },

    nodesById: new Map(),

    descriptorsById: new Map(),

    incomingEdges: new Map(),

    outgoingEdges: new Map(),
}

const nodeTones: Record<CFGNode["kind"], GraphNodeTone> = {
    ENTRY: "success",

    EXIT: "structure",

    BASIC_BLOCK: "statement",

    CONDITION: "condition",

    LOOP_HEADER: "condition",
}

const edgeTones: Record<CFGEdgeKind, GraphEdgeTone> = {
    NORMAL: "default",

    TRUE: "success",

    FALSE: "error",

    BACK: "loop",
}

const nodeKindLabels: Record<CFGNode["kind"], string> = {
    ENTRY: "Entry",

    EXIT: "Exit",

    BASIC_BLOCK: "Basic block",

    CONDITION: "Condition",

    LOOP_HEADER: "Loop header",
}

function getEdgeLabel(edge: CFGEdge): string | undefined {
    if (edge.label !== undefined) {
        return edge.label
    }

    return edge.kind === "NORMAL" ? undefined : edge.kind
}

function createNodeDescriptor(node: CFGNode): GraphNodeDescriptor {
    const firstInstruction = node.instructions[0]

    const description = firstInstruction ? firstInstruction.text : nodeKindLabels[node.kind]

    return {
        id: node.id,

        label: node.label,

        description,

        tone: nodeTones[node.kind],

        range: node.range ?? firstInstruction?.range,
    }
}

export function createCFGGraphModel(cfg: ControlFlowGraph | undefined): CFGGraphModel {
    if (!cfg) {
        return EMPTY_CFG_MODEL
    }

    const nodesById = new Map<string, CFGNode>()

    const descriptorsById = new Map<string, GraphNodeDescriptor>()

    const incomingEdges = new Map<string, CFGEdge[]>()

    const outgoingEdges = new Map<string, CFGEdge[]>()

    const graph: GraphDescriptor = {
        nodes: [],
        edges: [],
    }

    for (const node of cfg.nodes) {
        const descriptor = createNodeDescriptor(node)

        nodesById.set(node.id, node)

        descriptorsById.set(node.id, descriptor)

        incomingEdges.set(node.id, [])

        outgoingEdges.set(node.id, [])

        graph.nodes.push(descriptor)
    }

    for (const edge of cfg.edges) {
        outgoingEdges.get(edge.source)?.push(edge)

        incomingEdges.get(edge.target)?.push(edge)

        graph.edges.push({
            id: edge.id,

            source: edge.source,

            target: edge.target,

            label: getEdgeLabel(edge),

            tone: edgeTones[edge.kind],
        })
    }

    return {
        graph,
        nodesById,
        descriptorsById,
        incomingEdges,
        outgoingEdges,
    }
}

function createRelatedNodes(
    model: CFGGraphModel,

    edges: CFGEdge[],

    direction: "incoming" | "outgoing",
): GraphRelatedNode[] {
    const relations = new Map<
        string,
        {
            node: CFGNode
            kinds: Set<string>
        }
    >()

    for (const edge of edges) {
        const nodeId = direction === "incoming" ? edge.source : edge.target

        const node = model.nodesById.get(nodeId)

        if (!node) {
            continue
        }

        const kind = getEdgeLabel(edge) ?? edge.kind

        const existing = relations.get(nodeId)

        if (existing) {
            existing.kinds.add(kind)

            continue
        }

        relations.set(nodeId, {
            node,

            kinds: new Set([kind]),
        })
    }

    return Array.from(relations.values(), ({ node, kinds }) => ({
        id: node.id,

        label: node.label,

        description: `${nodeKindLabels[node.kind]} · ` + [...kinds].join(", "),
    }))
}

export function getCFGNodeDetails(
    model: CFGGraphModel,
    nodeId: string,
): GraphNodeDetailsDescriptor | undefined {
    const node = model.nodesById.get(nodeId)

    const descriptor = model.descriptorsById.get(nodeId)

    if (!node || !descriptor) {
        return undefined
    }

    const predecessors = createRelatedNodes(
        model,
        model.incomingEdges.get(nodeId) ?? [],
        "incoming",
    )

    const successors = createRelatedNodes(model, model.outgoingEdges.get(nodeId) ?? [], "outgoing")

    const propertySections: GraphPropertySection[] = [
        {
            id: "properties",

            title: "Properties",

            properties: [
                {
                    label: "ID",
                    value: node.id,
                },
                {
                    label: "Kind",
                    value: node.kind,
                },
                {
                    label: "Instructions",
                    value: node.instructions.length,
                },
                {
                    label: "Predecessors",
                    value: predecessors.length,
                },
                {
                    label: "Successors",
                    value: successors.length,
                },
            ],
        },
    ]

    if (node.instructions.length > 0) {
        propertySections.push({
            id: "instructions",

            title: "Instructions",

            properties: node.instructions.map((instruction, index) => ({
                label: String(index + 1),

                value: instruction.text,
            })),
        })
    }

    return {
        node: descriptor,

        propertySections,

        relationSections: [
            {
                id: "predecessors",

                title: "Predecessors",

                nodes: predecessors,
            },
            {
                id: "successors",

                title: "Successors",

                nodes: successors,
            },
        ],
    }
}
