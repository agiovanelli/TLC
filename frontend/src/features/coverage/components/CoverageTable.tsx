import {
    CheckCircle,
    CircleX,
} from "lucide-react"

import {
    AnalysisTable,
    type AnalysisColumn,
} from "@/components/analysis/AnalysisTable"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { cn } from "@/lib/utils"

import {
    COVERAGE_KIND_LABELS,
    type CoverageRow,
} from "../utils/coverageUtils"

const columns: AnalysisColumn<CoverageRow>[] = [
    {
        id: "status",

        header: "Status",

        headerClassName: "w-32",

        render: (row) => {
            const covered = row.target.covered

            const Icon = covered
                ? CheckCircle
                : CircleX

            return (
                <span
                    className={cn(
                        "inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium",

                        covered
                            ? "text-success"
                            : "text-error",
                    )}
                >
                    <Icon className="size-3.5 shrink-0" />

                    {covered
                        ? "Covered"
                        : "Uncovered"}
                </span>
            )
        },
    },
    {
        id: "test",

        header: "Test",

        render: (row) => (
            <span
                title={row.testName}
                className="block truncate text-xs"
            >
                {row.testName}
            </span>
        ),
    },
    {
        id: "metric",

        header: "Metric",

        headerClassName: "w-36",

        render: (row) => (
            <span className="text-xs text-muted-foreground">
                {COVERAGE_KIND_LABELS[row.kind]}
            </span>
        ),
    },
    {
        id: "target",

        header: "Target",

        render: (row) => (
            <div className="min-w-0 space-y-0.5">
                <p
                    title={row.target.label}
                    className="truncate font-mono text-xs font-medium"
                >
                    {row.target.label}
                </p>

                <p
                    title={row.target.targetId ?? row.target.id}
                    className="truncate font-mono text-[10px] text-muted-foreground"
                >
                    {row.target.targetId ?? row.target.id}
                </p>
            </div>
        ),
    },
    {
        id: "description",

        header: "Description",

        render: (row) => (
            <span
                title={row.target.description}
                className="block truncate text-xs text-muted-foreground"
            >
                {row.target.description ?? "—"}
            </span>
        ),
    },
    {
        id: "position",

        header: "Position",

        headerClassName: "w-24",

        render: (row) => (
            <SourceLocationButton
                range={row.target.range}
            />
        ),
    },
]

interface CoverageTableProps {
    rows: readonly CoverageRow[]
}

export function CoverageTable({
    rows,
}: CoverageTableProps) {
    return (
        <AnalysisTable<CoverageRow>
            items={rows}
            columns={columns}
            getRowKey={(row) => row.key}
            getSourceRange={(row) => row.target.range}
            className="min-w-220 table-fixed"
        />
    )
}