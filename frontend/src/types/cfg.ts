import type { AnalysisReport } from "./analysis"

import type { SourceRange } from "./source"

export type CFGNodeKind = "ENTRY" | "EXIT" | "BASIC_BLOCK" | "CONDITION" | "LOOP_HEADER"

export type CFGEdgeKind = "NORMAL" | "TRUE" | "FALSE" | "BACK"

export interface CFGInstruction {
    id: string

    text: string

    range?: SourceRange
}

export interface CFGNode {
    id: string

    kind: CFGNodeKind

    label: string

    instructions: CFGInstruction[]

    range?: SourceRange
}

export interface CFGEdge {
    id: string

    source: string

    target: string

    kind: CFGEdgeKind

    label?: string
}

export interface ControlFlowGraph {
    testId: string

    testName: string

    entryNodeId: string

    exitNodeId: string

    nodes: CFGNode[]

    edges: CFGEdge[]
}

export interface CFGReport extends AnalysisReport {
    graphs: ControlFlowGraph[]
}
