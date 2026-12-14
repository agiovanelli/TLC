import { cn } from "@/lib/utils"

import {
    COVERAGE_KIND_LABELS,
    formatCoveragePercentage,
    type CoverageStatistics,
} from "../utils/coverageUtils"

interface CoverageSummaryProps {
    statistics: readonly CoverageStatistics[]
}

function CoverageMetricCard({
    metric,
}: {
    metric: CoverageStatistics
}) {
    const percentage = metric.percentage

    const isComplete =
        percentage === 100

    return (
        <div className="min-w-0 space-y-2 px-3 py-3">
            <p className="truncate text-[10px] text-muted-foreground">
                {COVERAGE_KIND_LABELS[metric.kind]}
            </p>

            <p
                className={cn(
                    "text-xl font-semibold tabular-nums",

                    isComplete
                        ? "text-success"
                        : "text-foreground",
                )}
            >
                {metric.available
                    ? formatCoveragePercentage(percentage)
                    : "—"}
            </p>

            <div
                role="progressbar"
                aria-label={COVERAGE_KIND_LABELS[metric.kind]}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percentage ?? undefined}
                aria-valuetext={
                    !metric.available
                        ? "Not available"
                        : percentage === null
                          ? "No coverage targets"
                          : formatCoveragePercentage(percentage)
                }
                className="h-1.5 overflow-hidden rounded-full bg-muted"
            >
                {percentage !== null && (
                    <div
                        className={cn(
                            "h-full rounded-full",

                            isComplete
                                ? "bg-success"
                                : "bg-primary",
                        )}
                        style={{
                            width: `${percentage}%`,
                        }}
                    />
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-muted-foreground">
                {!metric.available ? (
                    <span>Not available</span>
                ) : metric.totalCount === 0 ? (
                    <span>No targets</span>
                ) : (
                    <>
                        <span className="tabular-nums">
                            {metric.coveredCount}/
                            {metric.totalCount} covered
                        </span>

                        <span className="tabular-nums">
                            {metric.uncoveredCount} remaining
                        </span>
                    </>
                )}
            </div>
        </div>
    )
}

export function CoverageSummary({
    statistics,
}: CoverageSummaryProps) {
    return (
        <section
            aria-label="Coverage summary"
            className="grid shrink-0 grid-cols-3 divide-x border-b bg-panel"
        >
            {statistics.map((metric) => (
                <CoverageMetricCard
                    key={metric.kind}
                    metric={metric}
                />
            ))}
        </section>
    )
}