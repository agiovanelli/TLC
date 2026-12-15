import { formatDuration } from "@/lib/formatters"

import { ListChecks, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

import { ExecutionStatus } from "@/components/common/ExecutionStatus"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { getPassedAssertionCount } from "../utils/resultUtils"

import type { CaseExecutionResult, ExecutionDisplayStatus } from "@/types/execution"

interface CaseExecutionSummaryProps {
    result: CaseExecutionResult | undefined

    status: ExecutionDisplayStatus

    hasExecution: boolean

    isActiveDocument: boolean

    onOpenResults: () => void
}

export function CaseExecutionSummary({
    result,
    status,
    hasExecution,
    isActiveDocument,
    onOpenResults,
}: CaseExecutionSummaryProps) {
    const assertions = result?.assertions ?? []

    const passedAssertions = getPassedAssertionCount(assertions)

    return (
        <section className="min-w-0 space-y-3 border-t bg-panel p-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Execution result
            </h3>

            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Status</span>

                <ExecutionStatus status={status} />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Assertions</span>

                <span className="tabular-nums">
                    {result ? `${passedAssertions}/${assertions.length} passed` : "—"}
                </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Duration</span>

                <span className="font-mono">{formatDuration(result?.durationMs)}</span>
            </div>

            {result?.error && (
                <div className="space-y-2 rounded-md border border-warning/20 bg-warning/10 p-2">
                    <div className="flex items-center gap-2">
                        <TriangleAlert className="size-3.5 shrink-0 text-warning" />

                        <span className="min-w-0 flex-1 break-all font-mono text-[10px]">
                            {result.error.code}
                        </span>

                        {isActiveDocument && <SourceLocationButton range={result.error.range} />}
                    </div>

                    <p className="break-words text-xs">{result.error.message}</p>
                </div>
            )}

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
