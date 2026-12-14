import type { ReactNode, Key } from "react"

import { cn } from "@/lib/utils"

import { revealSourceRange } from "@/services/editorService"

import type { SourceRange } from "@/types/source"

export interface AnalysisColumn<T> {
    id: string
    header: ReactNode
    headerClassName?: string
    cellClassName?: string
    render: (item: T) => ReactNode
}

interface AnalysisTableProps<T> {
    items: readonly T[]
    columns: readonly AnalysisColumn<T>[]
    getRowKey: (item: T) => Key
    getSourceRange?: (item: T) => SourceRange | undefined
    getRowClassName?: (item: T) => string | undefined
    className?: string
}

export function AnalysisTable<T>({
    items,
    columns,
    getRowKey,
    getSourceRange,
    getRowClassName,
    className,
}: AnalysisTableProps<T>) {
    return (
        <div className="min-h-0 min-w-0 flex-1 overflow-auto">
            <table className={cn("w-full border-collapse text-left text-xs", className)}>
                <thead className="sticky top-0 z-10 bg-panel text-muted-foreground">
                    <tr className="border-b">
                        {columns.map((column) => (
                            <th
                                key={column.id}
                                scope="col"
                                className={cn("px-3 py-2 font-medium", column.headerClassName)}
                            >
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {items.map((item) => {
                        const range = getSourceRange?.(item)

                        return (
                            <tr
                                key={getRowKey(item)}
                                onClick={range ? () => revealSourceRange(range) : undefined}
                                className={cn(
                                    "border-b border-border/50",
                                    "transition-colors hover:bg-muted/70",
                                    range && "cursor-pointer",
                                    getRowClassName?.(item),
                                )}
                            >
                                {columns.map((column) => (
                                    <td
                                        key={column.id}
                                        className={cn("px-3 py-2", column.cellClassName)}
                                    >
                                        {column.render(item)}
                                    </td>
                                ))}
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
