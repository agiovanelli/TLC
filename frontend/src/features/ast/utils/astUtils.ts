import type { ASTNode } from "@/types/ast"

import type { GraphDescriptor, GraphNodeDescriptor, GraphNodeTone } from "@/types/graph"

import type {
    GraphNodeDetailsDescriptor,
    GraphNodeProperty,
    GraphRelatedNode,
    GraphPropertySection,
} from "@/types/graphDetails"

export interface ASTGraphModel {
    graph: GraphDescriptor

    nodesById: ReadonlyMap<string, ASTNode>

    descriptorsById: ReadonlyMap<string, GraphNodeDescriptor>

    parentById: ReadonlyMap<string, string>
}

const EMPTY_AST_MODEL: ASTGraphModel = {
    graph: {
        nodes: [],
        edges: [],
    },

    nodesById: new Map(),

    descriptorsById: new Map(),

    parentById: new Map(),
}

function getASTNodeTone(node: ASTNode): GraphNodeTone {
    const kind = node.kind.toUpperCase()

    switch (kind) {
        case "PROGRAM":
        case "TEST":
        case "BLOCK":
            return "structure"

        case "INPUT":
        case "SET":
        case "CALL":
        case "AS":
        case "ASTRUE":
        case "ASFALSE":
        case "ASNULL":
        case "FOR":
            return "statement"

        case "IF":
        case "CONDITION":
            return "condition"

        case "EXPRESSION":
        case "BINARY_EXPRESSION":
        case "UNARY_EXPRESSION":
            return "expression"

        case "IDENTIFIER":
            return "identifier"

        case "INTEGER":
        case "DECIMAL":
        case "STRING":
        case "BOOLEAN":
        case "NULL":
        case "LITERAL":
            return "literal"

        default:
            return "default"
    }
}

function createNodeDescriptor(node: ASTNode): GraphNodeDescriptor {
    return {
        id: node.id,

        label: node.label,

        description: node.value === undefined ? node.kind : `${node.kind}: ${String(node.value)}`,

        tone: getASTNodeTone(node),

        range: node.range,
    }
}

interface ASTTraversalEntry {
    node: ASTNode
    parentId?: string
}

export function createASTGraphModel(root: ASTNode | null | undefined): ASTGraphModel {
    if (!root) {
        return EMPTY_AST_MODEL
    }

    const graph: GraphDescriptor = {
        nodes: [],
        edges: [],
    }

    const nodesById = new Map<string, ASTNode>()

    const descriptorsById = new Map<string, GraphNodeDescriptor>()

    const parentById = new Map<string, string>()

    const stack: ASTTraversalEntry[] = [{ node: root }]

    while (stack.length > 0) {
        const entry = stack.pop()

        if (!entry) {
            continue
        }

        const { node, parentId } = entry

        if (nodesById.has(node.id)) {
            continue
        }

        const descriptor = createNodeDescriptor(node)

        nodesById.set(node.id, node)

        descriptorsById.set(node.id, descriptor)

        graph.nodes.push(descriptor)

        if (parentId !== undefined) {
            parentById.set(node.id, parentId)

            graph.edges.push({
                id: JSON.stringify([parentId, node.id]),

                source: parentId,

                target: node.id,
            })
        }

        for (let index = node.children.length - 1; index >= 0; index--) {
            stack.push({
                node: node.children[index],
                parentId: node.id,
            })
        }
    }

    return {
        graph,
        nodesById,
        descriptorsById,
        parentById,
    }
}

function createRelatedNode(node: ASTNode): GraphRelatedNode {
    return {
        id: node.id,
        label: node.label,
        description: node.kind,
    }
}

export function getASTNodeDetails(
    model: ASTGraphModel,
    nodeId: string,
): GraphNodeDetailsDescriptor | undefined {
    const node = model.nodesById.get(nodeId)

    const descriptor = model.descriptorsById.get(nodeId)

    if (!node || !descriptor) {
        return undefined
    }

    const properties: GraphNodeProperty[] = [
        {
            label: "ID",
            value: node.id,
        },
        {
            label: "Kind",
            value: node.kind,
        },
        {
            label: "Children",
            value: node.children.length,
        },
    ]

    if (node.value !== undefined) {
        properties.push({
            label: "Value",
            value: node.value,
        })
    }

    const propertySections: GraphPropertySection[] = [
        {
            id: "properties",
            title: "Properties",
            properties,
        },
    ]

    const attributes = Object.entries(node.attributes ?? {}).map(([label, value]) => ({
        label,
        value,
    }))

    if (attributes.length > 0) {
        propertySections.push({
            id: "attributes",
            title: "Attributes",
            properties: attributes,
        })
    }

    const parentId = model.parentById.get(node.id)

    const parent = parentId !== undefined ? model.nodesById.get(parentId) : undefined

    return {
        node: descriptor,

        propertySections,

        relationSections: [
            {
                id: "parent",
                title: "Parent",
                nodes: parent ? [createRelatedNode(parent)] : [],
            },
            {
                id: "children",
                title: "Children",
                nodes: node.children.map(createRelatedNode),
            },
        ],
    }
}
