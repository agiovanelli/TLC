import type { AnalysisReport } from "@/types/analysis"
import type { SourceDocument } from "@/types/document"

export function getCurrentReport<T extends AnalysisReport>(
    report: T | undefined,
    document: SourceDocument | undefined,
): T | undefined {
    if (
        !report ||
        !document ||
        report.documentId !== document.id ||
        report.sourceContent !== document.content
    ) {
        return undefined
    }

    return report
}
