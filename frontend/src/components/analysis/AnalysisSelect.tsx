import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

// Mantiene i filtri nativi e centralizza lo stile comune delle toolbar.
export function AnalysisSelect({ className, ...props }: ComponentProps<"select">) {
    return (
        <select
            {...props}
            className={cn(
                "h-7 rounded-md border bg-workspace px-2 text-xs outline-none focus:border-ring disabled:opacity-50",
                className,
            )}
        />
    )
}
