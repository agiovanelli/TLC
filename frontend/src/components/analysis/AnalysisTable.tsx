// Limita le righe renderizzate mantenendo la navigazione sui risultati del report filtrato.
import { useLayoutEffect, useRef, useState, type ReactNode, type Key } from "react"

import { Button } from "@/components/ui/button"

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
    focusedRowKey?: Key | null
}

export function AnalysisTable<T>({
    items,
    columns,
    getRowKey,
    getSourceRange,
    getRowClassName,
    className,
    focusedRowKey = null,
}: AnalysisTableProps<T>) {
    const pageSize = 100
    const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
    const [navigation, setNavigation] = useState({ page: 0, focusedRowKey: null as Key | null })
    const scrollRef = useRef<HTMLDivElement>(null)

    let page = Math.min(navigation.page, pageCount - 1)

    if (focusedRowKey !== navigation.focusedRowKey) {
        const index =
            focusedRowKey === null
                ? -1
                : items.findIndex((item) => getRowKey(item) === focusedRowKey)

        if (index >= 0) {
            page = Math.floor(index / pageSize)
        }

        setNavigation({ page, focusedRowKey })
    } else if (page !== navigation.page) {
        setNavigation({ page, focusedRowKey })
    }

    const start = page * pageSize
    const end = Math.min(start + pageSize, items.length)
    const pageItems = items.slice(start, end)

    useLayoutEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0
        }
    }, [page])

    function goToPage(nextPage: number) {
        setNavigation({
            page: Math.max(0, Math.min(nextPage, pageCount - 1)),
            focusedRowKey,
        })
    }

    return (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <div ref={scrollRef} className="min-h-0 min-w-0 flex-1 overflow-auto">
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
                        {pageItems.map((item) => {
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

            {pageCount > 1 && (
                <nav
                    aria-label="Table pagination"
                    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-1 text-xs"
                >
                    <span aria-live="polite" className="text-muted-foreground tabular-nums">
                        {start + 1}–{end} of {items.length} rows
                    </span>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            disabled={page === 0}
                            onClick={() => goToPage(0)}
                        >
                            First
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            disabled={page === 0}
                            onClick={() => goToPage(page - 1)}
                        >
                            Previous
                        </Button>
                        <span className="px-1 tabular-nums">
                            {page + 1} / {pageCount}
                        </span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            disabled={page === pageCount - 1}
                            onClick={() => goToPage(page + 1)}
                        >
                            Next
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            disabled={page === pageCount - 1}
                            onClick={() => goToPage(pageCount - 1)}
                        >
                            Last
                        </Button>
                    </div>
                </nav>
            )}
        </div>
    )
}
