import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { FileCode, ScanSearch, RefreshCw, SearchX } from "lucide-react"

import { EmptyState } from "@/components/common/EmptyState"

interface ViewerMessage {
    title: string
    description?: string
    icon?: LucideIcon
    iconColor?: string
}

interface AnalysisViewerProps {
    hasDocument: boolean
    hasReport: boolean
    isStale: boolean
    isEmpty: boolean
    hasMatchingItems?: boolean

    noDocumentMessage: ViewerMessage
    noReportMessage: ViewerMessage
    emptyMessage: ViewerMessage
    noMatchesMessage?: ViewerMessage

    toolbar?: ReactNode
    footer?: ReactNode
    children: ReactNode
}

export function AnalysisViewer({
    hasDocument,
    hasReport,
    isStale,
    isEmpty,
    hasMatchingItems = true,
    noDocumentMessage,
    noReportMessage,
    emptyMessage,
    noMatchesMessage,
    toolbar,
    footer,
    children,
}: AnalysisViewerProps) {
    // Gli stati del report hanno precedenza sui risultati dei filtri.
    let content: ReactNode

    if (!hasDocument) {
        content = <EmptyState {...noDocumentMessage} icon={noDocumentMessage.icon ?? FileCode} />
    } else if (!hasReport) {
        content = <EmptyState {...noReportMessage} icon={noReportMessage.icon ?? ScanSearch} />
    } else if (isStale) {
        content = (
            <EmptyState
                icon={RefreshCw}
                title="Analysis out of date"
                description="The source document has changed. Run the analysis again."
                iconColor="text-warning"
            />
        )
    } else if (isEmpty) {
        content = <EmptyState {...emptyMessage} icon={emptyMessage.icon ?? ScanSearch} />
    } else if (!hasMatchingItems) {
        content = (
            <EmptyState
                title="No matching items"
                description="Try changing your search or filters."
                {...noMatchesMessage}
                icon={noMatchesMessage?.icon ?? SearchX}
            />
        )
    } else {
        content = (
            <>
                {children}
                {footer}
            </>
        )
    }

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
            {toolbar}

            {content}
        </section>
    )
}
