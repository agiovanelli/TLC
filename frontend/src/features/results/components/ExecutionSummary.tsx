import { formatDuration } from "@/lib/formatters"

import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { ExecutionStatus } from "@/components/common/ExecutionStatus"

import { getAggregateExecutionStatus, type ExecutionStatistics } from "../utils/resultUtils"

interface ExecutionSummaryProps {
    statistics: ExecutionStatistics

    durationMs: number
}

interface SummaryMetricProps {
    label: string

    value: ReactNode

    className?: string
}

function SummaryMetric({ label, value, className }: SummaryMetricProps) {
    return (
        <div className="min-w-0 flex-1 px-3 py-2">
            <p className="truncate text-[10px] text-muted-foreground">{label}</p>

            <p className={cn("text-xl font-semibold tabular-nums", className)}>{value}</p>
        </div>
    )
}

export function ExecutionSummary({ statistics, durationMs }: ExecutionSummaryProps) {
    const segments = [
        {
            id: "passed",
            label: "Passed",
            count: statistics.passedCount,
            color: "bg-success",
        },
        {
            id: "failed",
            label: "Failed",
            count: statistics.failedCount,
            color: "bg-error",
        },
        {
            id: "errors",
            label: "Errors",
            count: statistics.errorCount,
            color: "bg-warning",
        },
        {
            id: "no-assertions",
            label: "No assertions",
            count: statistics.noAssertionsCount,
            color: "bg-muted-foreground",
        },
        {
            id: "not-executed",
            label: "Not executed",
            count: statistics.notExecutedCount,
            color: "bg-border",
        },
        {
            id: "not-selected",
            label: "Not selected",
            count: statistics.notSelectedCount,
            color: "bg-muted-foreground/25",
        },
    ]

    const passRate = statistics.passRate === null ? "—" : `${statistics.passRate.toFixed(1)}%`

    return (
        <section aria-label="Execution summary" className="shrink-0 border-b bg-panel">
            <div className="grid grid-cols-2 divide-x border-b sm:grid-cols-4 xl:grid-cols-7">
                <SummaryMetric label="Generated" value={statistics.totalCount} />

                <SummaryMetric
                    label="Passed"
                    value={statistics.passedCount}
                    className="text-success"
                />

                <SummaryMetric
                    label="Failed"
                    value={statistics.failedCount}
                    className="text-error"
                />

                <SummaryMetric
                    label="Errors"
                    value={statistics.errorCount}
                    className="text-warning"
                />

                <SummaryMetric label="No assertions" value={statistics.noAssertionsCount} />

                <SummaryMetric
                    label="Not executed"
                    value={statistics.notExecutedCount}
                    className="text-muted-foreground"
                />

                <SummaryMetric
                    label="Not selected"
                    value={statistics.notSelectedCount}
                    className="text-muted-foreground"
                />
            </div>

            <div className="space-y-2 px-3 py-2">
                <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
                    {statistics.totalCount > 0 &&
                        segments
                            .filter((segment) => segment.count > 0)
                            .map((segment) => (
                                <div
                                    key={segment.id}
                                    title={`${segment.label}: ${segment.count}`}
                                    className={segment.color}
                                    style={{
                                        width: `${(segment.count / statistics.totalCount) * 100}%`,
                                    }}
                                />
                            ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        Last run:
                        <ExecutionStatus status={getAggregateExecutionStatus(statistics)} />
                    </span>

                    <span>
                        Executed / requested:{" "}
                        <strong className="font-medium text-foreground">
                            {statistics.executedCount}/{statistics.requestedCount}
                        </strong>
                    </span>

                    <span>
                        Pass rate (executed):{" "}
                        <strong className="font-medium text-foreground">{passRate}</strong>
                    </span>

                    <span>
                        Assertions:{" "}
                        <strong className="font-medium text-foreground">
                            {statistics.passedAssertionCount}/{statistics.assertionCount}
                        </strong>
                    </span>

                    <span>
                        Duration:{" "}
                        <strong className="font-medium text-foreground">
                            {formatDuration(durationMs)}
                        </strong>
                    </span>
                </div>
            </div>
        </section>
    )
}
