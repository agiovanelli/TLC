// Consente di mostrare la copertura effettiva senza modificare il grafo statico.
import { Target } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"

import { cn } from "@/lib/utils"

interface GraphCoverageControlProps {
    enabled: boolean

    available: boolean

    onChange: (enabled: boolean) => void
}

export function GraphCoverageControl({ enabled, available, onChange }: GraphCoverageControlProps) {
    const active = enabled && available

    return (
        <div className="flex shrink-0 items-center gap-2">
            <IconButton
                icon={Target}
                label={active ? "Hide coverage" : "Show coverage"}
                tooltip={
                    available
                        ? active
                            ? "Hide coverage"
                            : "Show coverage"
                        : "Coverage results are not available"
                }
                disabled={!available}
                aria-pressed={active}
                onClick={() => onChange(!enabled)}
                className={cn(active && "bg-selection text-selection-foreground")}
            />

            {active && (
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <span className="h-0.5 w-3 rounded-full bg-success" />
                        Covered
                    </div>

                    <div className="flex items-center gap-1">
                        <span className="w-3 border-t-2 border-dashed border-error" />
                        Uncovered
                    </div>
                </div>
            )}
        </div>
    )
}
