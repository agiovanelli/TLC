// Consente di alternare la consultazione dei risultati e della copertura.
import { ListChecks, ChartNoAxesCombined } from "lucide-react"

import { AnalysisToolbar } from "@/components/analysis/AnalysisToolbar"

import { Button } from "@/components/ui/button"

import { ResultsViewer } from "./ResultsViewer"

import { CoverageViewer } from "@/features/coverage/components/CoverageViewer"

import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { cn } from "@/lib/utils"

import type { ResultsViewMode } from "@/types/coverage"

const viewModes = [
    {
        id: "execution",
        label: "Execution",
        icon: ListChecks,
    },
    {
        id: "coverage",
        label: "Coverage",
        icon: ChartNoAxesCombined,
    },
] as const

export function ResultsPanel() {
    const viewMode = useViewerPreferencesStore((state) => state.resultsViewMode)

    const setViewMode = useViewerPreferencesStore((state) => state.setResultsViewMode)

    function selectView(mode: ResultsViewMode) {
        setViewMode(mode)
    }

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
            <AnalysisToolbar>
                {viewModes.map((mode) => {
                    const Icon = mode.icon

                    const isActive = mode.id === viewMode

                    return (
                        <Button
                            key={mode.id}
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-pressed={isActive}

                            onClick={() => selectView(mode.id)}

                            className={cn(
                                "h-7 gap-1.5 px-2 text-xs",

                                isActive && "bg-selection text-selection-foreground",
                            )}
                        >
                            <Icon className="size-3.5" />

                            {mode.label}
                        </Button>
                    )
                })}
            </AnalysisToolbar>

            <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
                {viewMode === "execution" ? <ResultsViewer /> : <CoverageViewer />}
            </div>
        </section>
    )
}
