import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface AnalysisToolbarProps {
    children: ReactNode
    className?: string
}

// Contenitore comune per i controlli dei diversi viewer.
export function AnalysisToolbar({ children, className }: AnalysisToolbarProps) {
    return (
        <div
            className={cn(
                "flex shrink-0 flex-wrap items-center gap-2 border-b bg-panel p-2",
                className,
            )}
        >
            {children}
        </div>
    )
}
