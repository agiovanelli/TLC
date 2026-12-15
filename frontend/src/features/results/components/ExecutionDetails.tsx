import { AnalysisSeparator } from "@/components/analysis/AnalysisSeparator"

import { formatDuration } from "@/lib/formatters"

import { X, TriangleAlert, ListChecks, Variable } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"
import { EmptyState } from "@/components/common/EmptyState"

import { ExecutionStatus } from "@/components/common/ExecutionStatus"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { AssertionResultsTable } from "./AssertionResultsTable"

import {
    EMPTY_ASSERTION_RESULTS,
    getPassedAssertionCount,
    type ExecutionResultRow,
} from "../utils/resultUtils"

interface ExecutionDetailsProps {
    row: ExecutionResultRow

    onClose: () => void
}

export function ExecutionDetails({ row, onClose }: ExecutionDetailsProps) {
    const { testCase, result } = row

    const assertions = result?.assertions ?? EMPTY_ASSERTION_RESULTS

    const passedAssertions = getPassedAssertionCount(assertions)

    return (
        <section
            aria-label="Test case execution details"
            className="flex min-h-0 min-w-0 flex-col overflow-hidden border-t bg-panel"
        >
            <header className="flex h-9 shrink-0 items-center gap-2 border-b px-3">
                <ExecutionStatus status={row.status} />

                <AnalysisSeparator />

                <div className="min-w-0 flex-1">
                    <p
                        title={`${row.testName} — ${testCase.caseName}`}
                        className="truncate text-xs font-medium"
                    >
                        {row.testName} — {testCase.caseName}
                    </p>
                </div>

                <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                    {formatDuration(result?.durationMs)}
                </span>

                <IconButton icon={X} label="Close execution details" onClick={onClose} />
            </header>

            <div className="min-h-0 flex-1 overflow-auto">
                <section className="space-y-2 border-b p-3">
                    <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Input values ({testCase.inputs.length})
                    </h3>

                    {testCase.inputs.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                            This case has no input parameters.
                        </p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {testCase.inputs.map((input) => (
                                <div
                                    key={input.inputId}
                                    className="flex min-w-0 items-center gap-2 rounded-md border bg-workspace px-2 py-1"
                                >
                                    <Variable className="size-3 shrink-0 text-primary" />

                                    <span className="break-all font-mono text-xs">
                                        {input.name}
                                    </span>

                                    <span className="text-muted-foreground">=</span>

                                    <span className="font-mono text-xs text-warning">
                                        {input.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {result?.error && (
                    <section className="border-b p-3">
                        <div className="space-y-2 rounded-md border border-warning/20 bg-warning/10 p-3">
                            <div className="flex items-center gap-2">
                                <TriangleAlert className="size-4 shrink-0 text-warning" />

                                <span className="text-xs font-medium">Execution error</span>

                                <div className="flex-1" />

                                <SourceLocationButton range={result.error.range} />
                            </div>

                            <p className="break-all font-mono text-[10px] text-muted-foreground">
                                {result.error.code}
                            </p>

                            <p className="break-words text-xs">{result.error.message}</p>
                        </div>
                    </section>
                )}

                <section className="flex min-w-0 flex-col">
                    <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Assertion results
                        </span>

                        {result && (
                            <span className="text-[10px] tabular-nums text-muted-foreground">
                                {passedAssertions}/{assertions.length} passed
                            </span>
                        )}
                    </div>

                    {!result ? (
                        <EmptyState
                            icon={ListChecks}
                            title={
                                row.status === "NOT_SELECTED"
                                    ? "Case not selected"
                                    : "Case not executed"
                            }
                            description={
                                row.status === "NOT_SELECTED"
                                    ? "This case was not requested in the last run."
                                    : "This case was requested but no execution result was received."
                            }
                            className="min-h-28"
                        />
                    ) : assertions.length === 0 ? (
                        <EmptyState
                            icon={ListChecks}
                            title="No assertions evaluated"
                            description={
                                result.status === "ERROR"
                                    ? "Execution stopped before any assertion was evaluated."
                                    : "This execution did not evaluate any assertions."
                            }
                            className="min-h-28"
                        />
                    ) : (
                        <AssertionResultsTable assertions={assertions} />
                    )}
                </section>
            </div>
        </section>
    )
}
