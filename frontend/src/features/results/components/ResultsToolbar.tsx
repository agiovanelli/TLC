import { AnalysisSelect } from "@/components/analysis/AnalysisSelect"

import { AnalysisSeparator } from "@/components/analysis/AnalysisSeparator"

import { Filter } from "lucide-react"

import { AnalysisToolbar } from "@/components/analysis/AnalysisToolbar"

import { TestSelector, type TestOption } from "@/components/analysis/TestSelector"

import { SearchInput } from "@/components/common/SearchInput"

import type { ExecutionStatusFilter } from "@/types/execution"

import { EXECUTION_STATUS_LABELS, EXECUTION_STATUS_ORDER } from "../utils/resultUtils"

interface ResultsToolbarProps {
    tests: readonly TestOption[]

    selectedTestId: string | null

    onTestSelect: (testId: string | null) => void

    statusFilter: ExecutionStatusFilter

    onStatusFilterChange: (status: ExecutionStatusFilter) => void

    searchQuery: string

    onSearchQueryChange: (query: string) => void

    disabled?: boolean
}

export function ResultsToolbar({
    tests,
    selectedTestId,
    onTestSelect,
    statusFilter,
    onStatusFilterChange,
    searchQuery,
    onSearchQueryChange,
    disabled = false,
}: ResultsToolbarProps) {
    return (
        <AnalysisToolbar>
            <TestSelector
                tests={tests}
                selectedTestId={selectedTestId}
                onSelect={(testId) => onTestSelect(testId || null)}
                disabled={disabled}
                allowAll
            />

            <AnalysisSeparator />

            <div className="flex min-w-0 items-center gap-2">
                <Filter className="size-3.5 shrink-0 text-muted-foreground" />

                <AnalysisSelect
                    aria-label="Filter execution status"
                    value={statusFilter}
                    disabled={disabled}
                    onChange={(event) =>
                        onStatusFilterChange(event.target.value as ExecutionStatusFilter)
                    }
                    className="min-w-28"
                >
                    <option value="all">All statuses</option>

                    {EXECUTION_STATUS_ORDER.map((status) => (
                        <option key={status} value={status}>
                            {EXECUTION_STATUS_LABELS[status]}
                        </option>
                    ))}
                </AnalysisSelect>
            </div>

            <div className="flex-1" />

            <SearchInput
                value={searchQuery}
                onChange={onSearchQueryChange}
                placeholder="Search results..."
                label="Search execution results"
                disabled={disabled}
                className="min-w-32"
            />
        </AnalysisToolbar>
    )
}
