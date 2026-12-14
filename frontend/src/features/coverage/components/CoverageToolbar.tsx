import { Filter, Target } from "lucide-react"

import { AnalysisToolbar } from "@/components/analysis/AnalysisToolbar"

import {
    TestSelector,
    type TestOption,
} from "@/components/analysis/TestSelector"

import { SearchInput } from "@/components/common/SearchInput"

import type {
    CoverageKindFilter,
    CoverageStatusFilter,
} from "@/types/coverage"

import {
    COVERAGE_KIND_LABELS,
    COVERAGE_KIND_ORDER,
} from "../utils/coverageUtils"

interface CoverageToolbarProps {
    tests: readonly TestOption[]

    selectedTestId: string | null

    onTestSelect: (
        testId: string | null,
    ) => void

    kindFilter: CoverageKindFilter

    onKindFilterChange: (
        kind: CoverageKindFilter,
    ) => void

    statusFilter: CoverageStatusFilter

    onStatusFilterChange: (
        status: CoverageStatusFilter,
    ) => void

    searchQuery: string

    onSearchQueryChange: (
        query: string,
    ) => void

    disabled?: boolean
}

export function CoverageToolbar({
    tests,
    selectedTestId,
    onTestSelect,
    kindFilter,
    onKindFilterChange,
    statusFilter,
    onStatusFilterChange,
    searchQuery,
    onSearchQueryChange,
    disabled = false,
}: CoverageToolbarProps) {
    return (
        <AnalysisToolbar>
            <TestSelector
                tests={tests}
                selectedTestId={selectedTestId}
                onSelect={(testId) =>
                    onTestSelect(testId || null)
                }
                disabled={disabled}
                allowAll
            />

            <div className="h-4 w-px bg-border" />

            <div className="flex min-w-0 items-center gap-2">
                <Target className="size-3.5 shrink-0 text-muted-foreground" />

                <select
                    aria-label="Filter coverage metric"
                    value={kindFilter}
                    disabled={disabled}
                    onChange={(event) =>
                        onKindFilterChange(
                            event.target.value as CoverageKindFilter,
                        )
                    }
                    className="h-7 min-w-28 rounded-md border bg-workspace px-2 text-xs outline-none focus:border-ring disabled:opacity-50"
                >
                    <option value="all">
                        All metrics
                    </option>

                    {COVERAGE_KIND_ORDER.map((kind) => (
                        <option
                            key={kind}
                            value={kind}
                        >
                            {COVERAGE_KIND_LABELS[kind]}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex min-w-0 items-center gap-2">
                <Filter className="size-3.5 shrink-0 text-muted-foreground" />

                <select
                    aria-label="Filter coverage status"
                    value={statusFilter}
                    disabled={disabled}
                    onChange={(event) =>
                        onStatusFilterChange(
                            event.target.value as CoverageStatusFilter,
                        )
                    }
                    className="h-7 min-w-28 rounded-md border bg-workspace px-2 text-xs outline-none focus:border-ring disabled:opacity-50"
                >
                    <option value="all">
                        All statuses
                    </option>

                    <option value="covered">
                        Covered
                    </option>

                    <option value="uncovered">
                        Uncovered
                    </option>
                </select>
            </div>

            <div className="flex-1" />

            <SearchInput
                value={searchQuery}
                onChange={onSearchQueryChange}
                placeholder="Search targets..."
                label="Search coverage targets"
                disabled={disabled}
                className="min-w-32"
            />
        </AnalysisToolbar>
    )
}