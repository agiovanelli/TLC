import { CircleX, TriangleAlert, Info } from "lucide-react"

import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { cn } from "@/lib/utils"

import { CATEGORY_LABELS, PHASE_LABELS, getDiagnosticCategory } from "../utils/diagnosticUtils"

import type { Diagnostic } from "@/types/diagnostic"

const severityStyles = {
    error: {
        icon: CircleX,
        color: "text-error",
    },
    warning: {
        icon: TriangleAlert,
        color: "text-warning",
    },
    info: {
        icon: Info,
        color: "text-info",
    },
}

const columns: AnalysisColumn<Diagnostic>[] = [
    {
        id: "code",
        header: "Code",
        headerClassName: "w-24",
        cellClassName: "align-top",
        render: (diagnostic) => {
            const style = severityStyles[diagnostic.severity]
            const Icon = style.icon

            return (
                <div className="flex items-center gap-2">
                    <Icon
                        aria-label={diagnostic.severity}
                        className={cn("size-3.5 shrink-0", style.color)}
                    />

                    <span className="font-mono text-muted-foreground">{diagnostic.code}</span>
                </div>
            )
        },
    },
    {
        id: "message",
        header: "Message",
        cellClassName: "align-top",
        render: (diagnostic) => <span className="break-words">{diagnostic.message}</span>,
    },
    {
        id: "category",
        header: "Category",
        headerClassName: "w-32",
        cellClassName: "align-top",
        render: (diagnostic) => {
            const category = getDiagnosticCategory(diagnostic)
            return (
                <span
                    title={`Analysis phase: ${PHASE_LABELS[diagnostic.phase]}`}
                    className={
                        category === "test-quality" ? "text-warning" : "text-muted-foreground"
                    }
                >
                    {CATEGORY_LABELS[category]}
                </span>
            )
        },
    },
    {
        id: "position",
        header: "Position",
        headerClassName: "w-24",
        cellClassName: "align-top",
        render: (diagnostic) => <SourceLocationButton range={diagnostic.range} />,
    },
]

interface DiagnosticTableProps {
    diagnostics: Diagnostic[]
}

export function DiagnosticTable({ diagnostics }: DiagnosticTableProps) {
    return (
        <AnalysisTable<Diagnostic>
            items={diagnostics}
            columns={columns}
            getRowKey={(diagnostic) => diagnostic.id}
            getSourceRange={(diagnostic) => diagnostic.range}
            className="min-w-100"
        />
    )
}
