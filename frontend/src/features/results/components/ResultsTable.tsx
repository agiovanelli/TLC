// Collega le righe dei risultati alla selezione del caso da ispezionare.
import { formatDuration } from "@/lib/formatters"

import { ChevronRight } from "lucide-react"

import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"

import { ExecutionStatus } from "@/components/common/ExecutionStatus"

import { IconButton } from "@/components/common/IconButton"

import { formatCaseInputs } from "@/features/generation/utils/generationUtils"

import {
    EMPTY_ASSERTION_RESULTS,
    getPassedAssertionCount,
    type ExecutionResultRow,
} from "../utils/resultUtils"

interface ResultsTableProps {
    rows: readonly ExecutionResultRow[]

    selectedRowKey: string | null

    onRowSelect: (row: ExecutionResultRow) => void
}

export function ResultsTable({ rows, selectedRowKey, onRowSelect }: ResultsTableProps) {
    const columns: AnalysisColumn<ExecutionResultRow>[] = [
        {
            id: "status",

            header: "Status",

            headerClassName: "w-32",

            render: (row) => <ExecutionStatus status={row.status} />,
        },
        {
            id: "test",

            header: "Test",

            render: (row) => (
                <span title={row.testName} className="block truncate text-xs">
                    {row.testName}
                </span>
            ),
        },
        {
            id: "case",

            header: "Test case",

            render: (row) => (
                <button
                    type="button"
                    title={row.testCase.caseName}
                    aria-pressed={selectedRowKey === row.key}
                    onClick={() => onRowSelect(row)}
                    className="block w-full truncate text-left font-medium text-primary hover:underline"
                >
                    {row.testCase.caseName}
                </button>
            ),
        },
        {
            id: "inputs",

            header: "Inputs",

            render: (row) => {
                const inputs = formatCaseInputs(row.testCase)

                return (
                    <span title={inputs} className="block truncate font-mono text-xs">
                        {inputs}
                    </span>
                )
            },
        },
        {
            id: "assertions",

            header: "Assertions",

            headerClassName: "w-24",

            cellClassName: "tabular-nums",

            render: (row) => {
                if (!row.result) {
                    return "—"
                }

                const assertions = row.result.assertions

                const passed = getPassedAssertionCount(assertions)

                return (
                    <span
                        className={passed === assertions.length ? "text-foreground" : "text-error"}
                    >
                        {passed}/{assertions.length}
                    </span>
                )
            },
        },
        {
            id: "duration",

            header: "Duration",

            headerClassName: "w-24",

            cellClassName: "font-mono text-muted-foreground",

            render: (row) => formatDuration(row.result?.durationMs),
        },
        {
            id: "message",

            header: "Message",

            render: (row) => {
                const assertions = row.result?.assertions ?? EMPTY_ASSERTION_RESULTS

                const message =
                    row.result?.error?.message ??
                    assertions.find((assertion) => assertion.status === "FAIL")?.message

                return (
                    <span title={message} className="block truncate text-xs text-muted-foreground">
                        {message ?? "—"}
                    </span>
                )
            },
        },
        {
            id: "details",

            header: "",

            headerClassName: "w-10",

            render: (row) => (
                <IconButton
                    icon={ChevronRight}
                    label={`Inspect ${row.testCase.caseName}`}
                    onClick={() => onRowSelect(row)}
                />
            ),
        },
    ]

    return (
        <AnalysisTable<ExecutionResultRow>
            items={rows}
            columns={columns}
            getRowKey={(row) => row.key}
            focusedRowKey={selectedRowKey}
            getRowClassName={(row) =>
                selectedRowKey === row.key ? "bg-selection text-selection-foreground" : ""
            }
            className="min-w-240 table-fixed"
        />
    )
}
