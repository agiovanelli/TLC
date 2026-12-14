import { ListChecks } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ExecutionStatus } from "@/components/common/ExecutionStatus"

import { getAggregateExecutionStatus, type ExecutionStatistics } from "../utils/resultUtils"

interface TestExecutionSummaryProps {
    statistics: ExecutionStatistics

    hasExecution: boolean

    onOpenResults: () => void
}

export function TestExecutionSummary({
    statistics,
    hasExecution,
    onOpenResults,
}: TestExecutionSummaryProps) {
    if (statistics.totalCount === 0) {
        return null
    }

    const status = getAggregateExecutionStatus(statistics)

    const segments = [
        {
            id: "PASS",
            count: statistics.passedCount,
            color: "bg-success",
        },
        {
            id: "FAIL",
            count: statistics.failedCount,
            color: "bg-error",
        },
        {
            id: "ERROR",
            count: statistics.errorCount,
            color: "bg-warning",
        },
        {
            id: "NO_ASSERTIONS",
            count: statistics.noAssertionsCount,
            color: "bg-muted-foreground",
        },
        {
            id: "NOT_EXECUTED",
            count: statistics.notExecutedCount,
            color: "bg-border",
        },
        {
            id: "NOT_SELECTED",
            count: statistics.notSelectedCount,
            color: "bg-muted-foreground/25",
        },
        {
            id: "NOT_RUN",
            count: statistics.notRunCount,
            color: "bg-border",
        },
    ]

    const metrics = [
        {
            label: "Passed",
            count: statistics.passedCount,
            color: "text-success",
        },
        {
            label: "Failed",
            count: statistics.failedCount,
            color: "text-error",
        },
        {
            label: "Errors",
            count: statistics.errorCount,
            color: "text-warning",
        },
        {
            label: "No assertions",
            count: statistics.noAssertionsCount,
            color: "text-muted-foreground",
        },
        {
            label: "Not executed",
            count: statistics.notExecutedCount,
            color: "text-muted-foreground",
        },
        {
            label: "Not selected",
            count: statistics.notSelectedCount,
            color: "text-muted-foreground",
        },
        {
            label: "Not run yet",
            count: statistics.notRunCount,
            color: "text-muted-foreground",
        },
    ]

    return (
        <section className="min-w-0 space-y-3 border-t bg-panel p-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Execution summary
            </h3>

            <div className="flex items-center justify-between gap-2">
                <ExecutionStatus status={status} />

                <span className="text-[10px] tabular-nums text-muted-foreground">
                    {hasExecution
                        ? `${statistics.executedCount}/${statistics.requestedCount} executed`
                        : `${statistics.totalCount} generated`}
                </span>
            </div>

            <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
                {segments
                    .filter((segment) => segment.count > 0)
                    .map((segment) => (
                        <div
                            key={segment.id}
                            title={`${segment.id}: ${segment.count}`}
                            className={segment.color}
                            style={{
                                width: `${(segment.count / statistics.totalCount) * 100}%`,
                            }}
                        />
                    ))}
            </div>

            <div className="space-y-1.5">
                {metrics
                    .filter((metric) =>
                        hasExecution
                            ? metric.label !== "Not run yet"
                            : metric.label === "Not run yet",
                    )
                    .map((metric) => (
                        <div
                            key={metric.label}
                            className="flex items-center justify-between gap-2 text-xs"
                        >
                            <span className="text-muted-foreground">{metric.label}</span>

                            <span className={`tabular-nums ${metric.color}`}>{metric.count}</span>
                        </div>
                    ))}
            </div>

            <Button
                variant="outline"
                size="sm"
                disabled={!hasExecution}
                onClick={onOpenResults}
                className="h-auto min-h-7 w-full justify-start gap-2 whitespace-normal px-2 py-1.5 text-left text-xs"
            >
                <ListChecks className="size-3.5 shrink-0 text-primary" />
                View execution results
            </Button>
        </section>
    )
}
