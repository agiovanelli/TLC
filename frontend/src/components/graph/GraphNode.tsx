// Rappresenta un nodo del grafo e gli eventuali controlli del sottoalbero.
import { Handle, Position } from "@xyflow/react"
import { Plus, Minus } from "lucide-react"

import type { Node, NodeProps } from "@xyflow/react"

import { cn } from "@/lib/utils"

import { GRAPH_NODE_WIDTH, GRAPH_NODE_HEIGHT } from "@/lib/graphLayout"

import type { GraphNodeDescriptor, GraphNodeTone, GraphDirection } from "@/types/graph"

export type GraphNodeData = Record<string, unknown> & {
    descriptor: GraphNodeDescriptor
    direction: GraphDirection
    highlighted: boolean
    dimmed: boolean
    onToggleSubtree?: (nodeId: string) => void
}

export type GraphFlowNode = Node<GraphNodeData, "analysis-node">

const toneStyles: Record<GraphNodeTone, string> = {
    default: "border-border",

    structure: "border-violet-500/60",

    statement: "border-blue-500/60",

    expression: "border-orange-500/60",

    identifier: "border-cyan-500/60",

    literal: "border-green-500/60",

    condition: "border-yellow-500/60",

    success: "border-success/60",

    error: "border-error/60",
}

export function GraphNode({ data, selected }: NodeProps<GraphFlowNode>) {
    const { descriptor, direction, highlighted, dimmed, onToggleSubtree } = data
    const subtree = descriptor.subtree

    const tone = descriptor.tone ?? "default"

    const horizontal = direction === "RIGHT"

    return (
        <div
            style={{
                width: GRAPH_NODE_WIDTH,
                height: GRAPH_NODE_HEIGHT,
            }}
            className={cn(
                "relative flex cursor-pointer flex-col justify-center gap-1",
                "overflow-hidden rounded-md border bg-card px-3",
                "text-card-foreground shadow-sm transition-opacity",
                toneStyles[tone],

                highlighted && "ring-2 ring-warning",

                selected && "ring-2 ring-primary",

                dimmed && !selected && "opacity-35",
            )}
        >
            <Handle
                type="target"
                position={horizontal ? Position.Left : Position.Top}
                isConnectable={false}
                className="opacity-0"
            />

            <div className="flex min-w-0 items-center gap-1">
                <p
                    title={descriptor.label}
                    className="min-w-0 flex-1 truncate font-mono text-xs font-semibold"
                >
                    {descriptor.label}
                </p>

                {subtree && onToggleSubtree && (
                    <button
                        type="button"
                        className="nodrag nopan flex size-5 shrink-0 items-center justify-center rounded border hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                        aria-label={`${subtree.collapsed ? "Expand" : "Collapse"} ${descriptor.label}`}
                        aria-expanded={!subtree.collapsed}
                        title={
                            subtree.collapsed
                                ? `Expand ${subtree.descendantCount} hidden nodes`
                                : "Collapse subtree"
                        }
                        onClick={(event) => {
                            event.stopPropagation()
                            onToggleSubtree(descriptor.id)
                        }}
                        onDoubleClick={(event) => event.stopPropagation()}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                                event.stopPropagation()
                            }
                        }}
                    >
                        {subtree.collapsed ? (
                            <Plus className="size-3" />
                        ) : (
                            <Minus className="size-3" />
                        )}
                    </button>
                )}
            </div>

            {subtree?.collapsed && (
                <p className="truncate text-[10px] font-medium text-primary">
                    {subtree.descendantCount} hidden{" "}
                    {subtree.descendantCount === 1 ? "node" : "nodes"}
                </p>
            )}

            {descriptor.description && !subtree?.collapsed && (
                <p
                    title={descriptor.description}
                    className="truncate text-[10px] text-muted-foreground"
                >
                    {descriptor.description}
                </p>
            )}

            <Handle
                type="source"
                position={horizontal ? Position.Right : Position.Bottom}
                isConnectable={false}
                className="opacity-0"
            />
        </div>
    )
}
