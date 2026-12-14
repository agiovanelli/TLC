interface AnalysisFooterProps {
    documentName: string
    visibleCount: number
    totalCount: number
    itemLabel: string
}

export function AnalysisFooter({
    documentName,
    visibleCount,
    totalCount,
    itemLabel,
}: AnalysisFooterProps) {
    return (
        <footer className="flex h-6 shrink-0 items-center justify-between gap-3 border-t px-3 text-[10px] text-muted-foreground">
            <span className="min-w-0 truncate" title={documentName}>
                {documentName}
            </span>

            <span className="shrink-0 tabular-nums">
                {visibleCount} of {totalCount} {itemLabel}
            </span>
        </footer>
    )
}
