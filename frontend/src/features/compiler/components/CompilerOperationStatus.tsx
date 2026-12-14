import { Circle, LoaderCircle, CircleCheck, CircleX, CircleStop, TriangleAlert } from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { useCompilerOperation, useCompilerOperationElapsedTime } from "@/hooks/useCompilerOperation"

import { useDocumentStore } from "@/stores/documentStore"
import { useCompilerClientStore } from "@/stores/compilerClientStore"

import { formatDuration } from "@/features/results/utils/resultUtils"

import { cn } from "@/lib/utils"

import type { CompilerOperationStatus as OperationStatus } from "@/types/compilerOperation"

interface OperationAppearance {
    icon: LucideIcon

    className: string

    iconClassName?: string
}

const STATUS_APPEARANCE: Record<OperationStatus, OperationAppearance> = {
    running: {
        icon: LoaderCircle,
        className: "text-primary",
        iconClassName: "animate-spin",
    },

    success: {
        icon: CircleCheck,
        className: "text-success",
    },

    error: {
        icon: CircleX,
        className: "text-error",
    },

    cancelled: {
        icon: CircleStop,
        className: "text-muted-foreground",
    },

    discarded: {
        icon: TriangleAlert,
        className: "text-warning",
    },
}

const IDLE_APPEARANCE: OperationAppearance = {
    icon: Circle,
    className: "text-muted-foreground",
    iconClassName: "size-2 fill-current",
}

export function CompilerOperationStatus() {
    const { operation, message, isBusy } = useCompilerOperation()

    const duration = useCompilerOperationElapsedTime()

    const clientAvailable = useCompilerClientStore((state) => state.client !== null)

    const documentName = useDocumentStore((state) =>
        operation
            ? state.documents.find((document) => document.id === operation.documentId)?.name
            : undefined,
    )

    const appearance = operation ? STATUS_APPEARANCE[operation.status] : IDLE_APPEARANCE

    const Icon = appearance.icon

    const statusMessage = operation ? message : clientAvailable ? "Ready" : "Compiler unavailable"

    const tooltip = [statusMessage, documentName, operation?.error?.code]
        .filter(Boolean)
        .join(" · ")

    return (
        <div
            className={cn("flex min-w-0 items-center gap-1.5", appearance.className)}
            title={tooltip}
        >
            <Icon className={cn("size-3.5 shrink-0", appearance.iconClassName)} />

            <span role="status" aria-live="polite" className="min-w-0 max-w-64 truncate">
                {statusMessage}
            </span>

            {documentName && (
                <span className="hidden max-w-32 truncate text-muted-foreground xl:inline">
                    {documentName}
                </span>
            )}

            {duration !== undefined && (
                <span
                    className="shrink-0 tabular-nums text-muted-foreground"
                    aria-label={isBusy ? "Elapsed time" : "Operation duration"}
                >
                    {formatDuration(duration)}
                </span>
            )}
        </div>
    )
}
