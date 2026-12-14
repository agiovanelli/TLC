import { List, CircleX, TriangleAlert, Info } from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SearchInput } from "@/components/common/SearchInput"

import { cn } from "@/lib/utils"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import type { Diagnostic, DiagnosticFilter } from "@/types/diagnostic"

import { getDiagnosticCounts } from "../utils/diagnosticUtils"

import { AnalysisToolbar } from "@/components/analysis/AnalysisToolbar"

interface FilterItem {
    id: DiagnosticFilter
    label: string
    icon: LucideIcon
    color: string
}

const filters: FilterItem[] = [
    {
        id: "all",
        label: "All",
        icon: List,
        color: "text-muted-foreground",
    },
    {
        id: "error",
        label: "Errors",
        icon: CircleX,
        color: "text-error",
    },
    {
        id: "warning",
        label: "Warnings",
        icon: TriangleAlert,
        color: "text-warning",
    },
    {
        id: "info",
        label: "Info",
        icon: Info,
        color: "text-info",
    },
]

interface DiagnosticToolbarProps {
    diagnostics: Diagnostic[]
    disabled: boolean
}

export function DiagnosticToolbar({ diagnostics, disabled }: DiagnosticToolbarProps) {
    const { severityFilter, searchQuery } = useViewerPreferencesStore((state) => state.diagnostics)

    const setSeverityFilter = useViewerPreferencesStore((state) => state.setSeverityFilter)

    const setSearchQuery = useViewerPreferencesStore((state) => state.setDiagnosticSearchQuery)

    const counts = getDiagnosticCounts(diagnostics)

    return (
        <AnalysisToolbar>
            <div className="flex flex-wrap items-center gap-1">
                {filters.map((filter) => {
                    const Icon = filter.icon
                    const isActive = severityFilter === filter.id

                    return (
                        <Button
                            key={filter.id}
                            variant="ghost"
                            size="sm"
                            disabled={disabled}
                            aria-pressed={isActive}
                            onClick={() => setSeverityFilter(filter.id)}
                            className={cn(
                                "h-7 gap-1.5 px-2 text-xs",
                                filter.color,
                                isActive && "bg-selection",
                            )}
                        >
                            <Icon className="size-3.5" />

                            {filter.label}

                            <span className="ml-0.5 tabular-nums">{counts[filter.id]}</span>
                        </Button>
                    )
                })}
            </div>

            <div className="flex-1" />

            <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Filter diagnostics..."
                label="Filter diagnostics"
                disabled={disabled}
                className="min-w-32"
            />
        </AnalysisToolbar>
    )
}
