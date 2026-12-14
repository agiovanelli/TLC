import { ArrowUpRight } from "lucide-react"

import { revealSourceRange } from "@/services/editorService"

import type { SourceRange } from "@/types/source"

interface SourceLocationButtonProps {
    range?: SourceRange
    label?: string
}

export function SourceLocationButton({ range, label }: SourceLocationButtonProps) {
    if (!range) {
        return <span className="text-muted-foreground">—</span>
    }

    const { line, column } = range.start

    return (
        <button
            type="button"
            aria-label={label ?? `Go to line ${line}, column ${column}`}
            onClick={(event) => {
                event.stopPropagation()
                revealSourceRange(range)
            }}
            className="flex items-center gap-1 font-mono text-primary hover:underline"
        >
            {line}:{column}
            <ArrowUpRight className="size-3 shrink-0" />
        </button>
    )
}
