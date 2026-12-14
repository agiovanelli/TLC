import {
    Package,
    Trash2,
    Clock,
    LoaderCircle,
    CircleCheck,
    CircleX,
    TriangleAlert,
    ChevronDown,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"

import { formatFileSize } from "@/lib/formatters"
import { cn } from "@/lib/utils"

import { requestLibraryRemoval } from "@/services/libraryService"

import { useFunctionStore } from "@/stores/functionStore"

import type { JarLibrary, LibraryStatus } from "@/types/library"

interface LibraryItemProps {
    library: JarLibrary
}

interface LibraryStatusAppearance {
    label: string

    icon: LucideIcon

    className: string

    iconClassName?: string
}

const STATUS_APPEARANCE: Record<LibraryStatus, LibraryStatusAppearance> = {
    PENDING: {
        label: "Pending analysis",
        icon: Clock,
        className: "text-muted-foreground",
    },

    LOADING: {
        label: "Analyzing...",
        icon: LoaderCircle,
        className: "text-primary",
        iconClassName: "animate-spin",
    },

    READY: {
        label: "Ready",
        icon: CircleCheck,
        className: "text-success",
    },

    ERROR: {
        label: "Analysis failed",
        icon: CircleX,
        className: "text-error",
    },
}

export function LibraryItem({ library }: LibraryItemProps) {
    const functionCount = useFunctionStore(
        (state) => state.functions.filter((fn) => fn.libraryId === library.id).length,
    )

    const appearance = STATUS_APPEARANCE[library.status]

    const StatusIcon = appearance.icon

    const errorCount = library.diagnostics.filter(
        (diagnostic) => diagnostic.severity === "error",
    ).length

    const warningCount = library.diagnostics.filter(
        (diagnostic) => diagnostic.severity === "warning",
    ).length

    return (
        <div className="group min-w-0 rounded-md border border-transparent transition-colors hover:border-border hover:bg-muted/50">
            <div className="flex min-w-0 items-center gap-3 p-2">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                    <Package className="size-5 text-primary" />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-xs font-medium" title={library.name}>
                        {library.name}
                    </p>

                    <p className="text-[11px] text-muted-foreground">
                        {formatFileSize(library.size)}
                    </p>

                    <div
                        className={cn(
                            "flex min-w-0 items-center gap-1.5 text-[10px]",
                            appearance.className,
                        )}
                    >
                        <StatusIcon className={cn("size-3 shrink-0", appearance.iconClassName)} />

                        <span className="truncate">{appearance.label}</span>
                    </div>

                    {library.status === "READY" && (
                        <p className="text-[10px] text-muted-foreground">
                            {functionCount} {functionCount === 1 ? "function" : "functions"}
                        </p>
                    )}
                </div>

                <IconButton
                    icon={Trash2}
                    label={`Remove ${library.name}`}
                    tooltip="Remove library"
                    tooltipSide="right"
                    onClick={() => requestLibraryRemoval(library.id)}
                    className="shrink-0 text-muted-foreground hover:bg-error/10 hover:text-error"
                />
            </div>

            {library.diagnostics.length > 0 && (
                <details className="group/diagnostics mx-2 mb-2 min-w-0 rounded-md border bg-background/50">
                    <summary className="flex cursor-pointer list-none items-center gap-2 px-2 py-1.5 text-[11px] [&::-webkit-details-marker]:hidden">
                        <ChevronDown className="size-3 shrink-0 -rotate-90 text-muted-foreground transition-transform group-open/diagnostics:rotate-0" />

                        <span className="min-w-0 flex-1">Diagnostics</span>

                        {errorCount > 0 && (
                            <span className="flex shrink-0 items-center gap-1 text-error">
                                <CircleX className="size-3" />

                                {errorCount}
                            </span>
                        )}

                        {warningCount > 0 && (
                            <span className="flex shrink-0 items-center gap-1 text-warning">
                                <TriangleAlert className="size-3" />

                                {warningCount}
                            </span>
                        )}
                    </summary>

                    <div className="space-y-2 border-t p-2">
                        {library.diagnostics.map((diagnostic, index) => {
                            const isError = diagnostic.severity === "error"

                            const DiagnosticIcon = isError ? CircleX : TriangleAlert

                            return (
                                <div
                                    key={`${diagnostic.code}-${index}`}
                                    className="min-w-0 space-y-1"
                                >
                                    <div
                                        className={cn(
                                            "flex items-center gap-1.5 text-[10px] font-medium",

                                            isError ? "text-error" : "text-warning",
                                        )}
                                    >
                                        <DiagnosticIcon className="size-3 shrink-0" />

                                        <span>{diagnostic.code}</span>
                                    </div>

                                    <p className="wrap-break-word text-[11px] text-foreground">
                                        {diagnostic.message}
                                    </p>

                                    {diagnostic.className && (
                                        <p className="break-all font-mono text-[10px] text-muted-foreground">
                                            {diagnostic.className}
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </details>
            )}
        </div>
    )
}
