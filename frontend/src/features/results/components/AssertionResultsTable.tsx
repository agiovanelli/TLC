import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"

import { ExecutionStatus } from "@/components/common/ExecutionStatus"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import type { AssertionResult } from "@/types/execution"

import { formatRuntimeValue } from "../utils/resultUtils"

const columns: AnalysisColumn<AssertionResult>[] = [
    {
        id: "status",

        header: "Status",

        headerClassName: "w-24",

        render: (assertion) => <ExecutionStatus status={assertion.status} />,
    },
    {
        id: "kind",

        header: "Assertion",

        headerClassName: "w-24",

        cellClassName: "font-mono font-medium",

        render: (assertion) => assertion.kind,
    },
    {
        id: "expected",

        header: "Expected",

        render: (assertion) => {
            const value = formatRuntimeValue(assertion.expected)

            return (
                <span title={value} className="block truncate font-mono">
                    {value}
                </span>
            )
        },
    },
    {
        id: "actual",

        header: "Actual",

        render: (assertion) => {
            const value = formatRuntimeValue(assertion.actual)

            return (
                <span
                    title={value}
                    className={
                        assertion.status === "PASS"
                            ? "block truncate font-mono text-success"
                            : "block truncate font-mono text-error"
                    }
                >
                    {value}
                </span>
            )
        },
    },
    {
        id: "message",

        header: "Message",

        render: (assertion) => (
            <span
                title={assertion.message}
                className="block truncate text-xs text-muted-foreground"
            >
                {assertion.message ?? "—"}
            </span>
        ),
    },
    {
        id: "position",

        header: "Position",

        headerClassName: "w-24",

        render: (assertion) => <SourceLocationButton range={assertion.range} />,
    },
]

interface AssertionResultsTableProps {
    assertions: readonly AssertionResult[]
}

export function AssertionResultsTable({ assertions }: AssertionResultsTableProps) {
    return (
        <AnalysisTable<AssertionResult>
            items={assertions}
            columns={columns}
            getRowKey={(assertion) => assertion.id}
            getSourceRange={(assertion) => assertion.range}
            className="min-w-180 table-fixed"
        />
    )
}
