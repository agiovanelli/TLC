import type { SourceRange } from "./source"

export type GraphDirection = "DOWN" | "RIGHT"

export type GraphNodeTone =
    | "default"
    | "structure"
    | "statement"
    | "expression"
    | "identifier"
    | "literal"
    | "condition"
    | "success"
    | "error"

export type GraphEdgeTone = "default" | "success" | "error" | "loop"

export interface GraphNodeDescriptor {
    id: string
    label: string
    description?: string
    tone?: GraphNodeTone
    range?: SourceRange
    subtree?: {
        collapsed: boolean
        descendantCount: number
    }
}

export interface GraphEdgeDescriptor {
    id: string
    source: string
    target: string
    label?: string
    tone?: GraphEdgeTone
}

export interface GraphDescriptor {
    nodes: GraphNodeDescriptor[]
    edges: GraphEdgeDescriptor[]
}

export interface GraphPosition {
    x: number
    y: number
}

export interface GraphLayout {
    positions: Record<string, GraphPosition>
}

export interface GraphFocusRequest {
    nodeId: string
}
