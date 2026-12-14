import { CheckCircle, XCircle, TriangleAlert, CircleMinus, Circle, Minus } from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { EXECUTION_STATUS_LABELS } from "@/features/results/utils/resultUtils"

import type { ExecutionDisplayStatus as ExecutionStatusValue } from "@/types/execution"

const statusIcons: Record<ExecutionStatusValue, LucideIcon> = {
    PASS: CheckCircle,

    FAIL: XCircle,

    ERROR: TriangleAlert,

    NO_ASSERTIONS: CircleMinus,

    NOT_EXECUTED: Circle,

    NOT_SELECTED: Minus,

    NOT_RUN: Circle,
}

const statusColors: Record<ExecutionStatusValue, string> = {
    PASS: "text-success",

    FAIL: "text-error",

    ERROR: "text-warning",

    NO_ASSERTIONS: "text-muted-foreground",

    NOT_EXECUTED: "text-muted-foreground",

    NOT_SELECTED: "text-muted-foreground",

    NOT_RUN: "text-muted-foreground",
}

interface ExecutionStatusProps {
    status: ExecutionStatusValue

    iconOnly?: boolean

    className?: string
}

export function ExecutionStatus({ status, iconOnly = false, className }: ExecutionStatusProps) {
    const Icon = statusIcons[status]

    const label = EXECUTION_STATUS_LABELS[status]

    return (
        <span
            title={label}
            aria-label={iconOnly ? label : undefined}
            className={cn(
                "inline-flex shrink-0 items-center gap-1.5",
                "whitespace-nowrap text-xs font-medium",
                statusColors[status],
                className,
            )}
        >
            <Icon aria-hidden="true" className="size-3.5 shrink-0" />

            {!iconOnly && <span>{label}</span>}
        </span>
    )
}
