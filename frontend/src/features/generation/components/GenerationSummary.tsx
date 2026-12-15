// Riepiloga i candidati generati e gli obiettivi, distinti dalla copertura di esecuzione.
import { useState } from "react"
import { TriangleAlert, Target, CircleHelp, ListFilter } from "lucide-react"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"
import { cn } from "@/lib/utils"

import {
    GENERATION_STRATEGY_LABELS,
    GENERATION_OBJECTIVE_LABELS,
    GENERATION_OBJECTIVE_STATUS_LABELS,
    getGenerationObjectiveSummary,
} from "../utils/generationUtils"

import type {
    GenerationReport,
    GenerationObjectiveStatus,
    TestGenerationResult,
} from "@/types/generation"

interface GenerationSummaryProps {
    report: GenerationReport
    result: TestGenerationResult
    isActiveDocument: boolean
}

const STATUS_ORDER: GenerationObjectiveStatus[] = ["TARGETED", "UNRESOLVED", "LIMIT_REACHED"]

const STATUS_COLORS: Record<GenerationObjectiveStatus, string> = {
    TARGETED: "text-primary",
    UNRESOLVED: "text-warning",
    LIMIT_REACHED: "text-warning",
}

export function GenerationSummary({ report, result, isActiveDocument }: GenerationSummaryProps) {
    const [filter, setFilter] = useState<"all" | GenerationObjectiveStatus>("all")
    const { counts, rows } = getGenerationObjectiveSummary(result)
    const visibleRows = rows.filter(
        ({ objective }) => filter === "all" || objective.status === filter,
    )

    return (
        <section className="min-w-0 space-y-3 border-t bg-panel p-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Generation summary
            </h3>

            <div className="space-y-1 text-xs">
                <p className="text-muted-foreground">Strategy</p>
                <p className="font-medium">
                    {GENERATION_STRATEGY_LABELS[report.configuration.strategy]}
                </p>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Generated cases / limit</span>
                <span className="tabular-nums">
                    {result.cases.length} / {report.configuration.maxCasesPerTest}
                </span>
            </div>

            <div className="space-y-2 border-t pt-3">
                <h4 className="text-xs font-medium">Generation objectives ({rows.length})</h4>
                <p className="text-[11px] text-muted-foreground">
                    Targeted means candidate inputs were generated, not that coverage was achieved.
                </p>

                {STATUS_ORDER.map((status) => (
                    <div key={status} className="flex items-center justify-between gap-2 text-xs">
                        <span className={STATUS_COLORS[status]}>
                            {GENERATION_OBJECTIVE_STATUS_LABELS[status]}
                        </span>
                        <span className="tabular-nums">{counts[status]}</span>
                    </div>
                ))}

                {rows.length > 0 && (
                    <div className="flex min-w-0 items-center gap-2">
                        <ListFilter className="size-3.5 shrink-0 text-muted-foreground" />
                        <select
                            aria-label="Filter generation objectives"
                            value={filter}
                            onChange={(event) => {
                                const value = event.target.value
                                if (
                                    value === "all" ||
                                    value === "TARGETED" ||
                                    value === "UNRESOLVED" ||
                                    value === "LIMIT_REACHED"
                                ) {
                                    setFilter(value)
                                }
                            }}
                            className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 text-xs"
                        >
                            <option value="all">All objectives</option>
                            {STATUS_ORDER.map((status) => (
                                <option key={status} value={status}>
                                    {GENERATION_OBJECTIVE_STATUS_LABELS[status]}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {visibleRows.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                        {rows.length === 0
                            ? "No generation objectives reported."
                            : "No matching objectives."}
                    </p>
                )}

                {visibleRows.map(({ objective, caseCount }) => {
                    const Icon =
                        objective.status === "TARGETED"
                            ? Target
                            : objective.status === "UNRESOLVED"
                              ? CircleHelp
                              : TriangleAlert
                    return (
                        <div
                            key={objective.id}
                            className="min-w-0 space-y-2 rounded-md border bg-workspace p-2"
                        >
                            <div
                                className={cn(
                                    "flex items-center gap-1.5 text-xs font-medium",
                                    STATUS_COLORS[objective.status],
                                )}
                            >
                                <Icon className="size-3.5 shrink-0" />
                                {GENERATION_OBJECTIVE_STATUS_LABELS[objective.status]}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                                {GENERATION_OBJECTIVE_LABELS[objective.kind]}
                            </p>
                            <p className="wrap-break-word text-xs">{objective.description}</p>
                            {objective.reason && (
                                <p className="wrap-break-word text-xs text-muted-foreground">
                                    {objective.reason}
                                </p>
                            )}
                            <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                                <span>
                                    {caseCount} associated {caseCount === 1 ? "case" : "cases"}
                                </span>
                                {isActiveDocument && objective.range && (
                                    <SourceLocationButton range={objective.range} />
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {result.warnings.length > 0 && (
                <div className="space-y-2 border-t pt-3">
                    <h4 className="text-xs font-medium">Generation warnings</h4>
                    {result.warnings.map((warning, index) => (
                        <div
                            key={index}
                            className="flex items-start gap-2 rounded-md border border-warning/20 bg-warning/10 p-2"
                        >
                            <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" />
                            <p className="min-w-0 wrap-break-word text-xs">{warning}</p>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}
