import { FlaskConical } from "lucide-react"

import type { ControlFlowGraph } from "@/types/cfg"

interface CFGTestSelectorProps {
    graphs: ControlFlowGraph[]

    selectedTestId: string | null

    onSelect: (testId: string) => void

    disabled?: boolean
}

export function CFGTestSelector({
    graphs,
    selectedTestId,
    onSelect,
    disabled = false,
}: CFGTestSelectorProps) {
    return (
        <div className="flex min-w-0 items-center gap-2">
            <div className="h-4 w-px bg-border" />

            <FlaskConical className="size-3.5 shrink-0 text-muted-foreground" />

            <select
                aria-label="Select test control flow graph"

                value={selectedTestId ?? ""}

                disabled={disabled || graphs.length === 0}

                onChange={(event) => onSelect(event.target.value)}

                className="h-7 min-w-24 max-w-48 rounded-md border bg-workspace px-2 text-xs outline-none focus:border-ring disabled:opacity-50"
            >
                {graphs.length === 0 && <option value="">No tests available</option>}

                {graphs.map((graph) => (
                    <option key={graph.testId} value={graph.testId}>
                        {graph.testName}
                    </option>
                ))}
            </select>
        </div>
    )
}
