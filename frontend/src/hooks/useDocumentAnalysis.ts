// Distingue il report corrente da un report relativo a un sorgente precedente.
import { useActiveDocument } from "./useActiveDocument"

import { useAnalysisStore } from "@/stores/analysisStore"

import { getCurrentReport } from "@/lib/analysisUtils"

import type { AnalysisKind, AnalysisReportMap } from "@/types/analysis"

import type { SourceDocument } from "@/types/document"

interface DocumentAnalysisResult<K extends AnalysisKind> {
    activeDocument: SourceDocument | undefined
    report: AnalysisReportMap[K] | undefined
    currentReport: AnalysisReportMap[K] | undefined
    isStale: boolean
    hasCurrentReport: boolean
}

export function useDocumentAnalysis<K extends AnalysisKind>(kind: K): DocumentAnalysisResult<K> {
    const activeDocument = useActiveDocument()

    const report = useAnalysisStore<AnalysisReportMap[K] | undefined>((state) =>
        activeDocument ? state.reports[activeDocument.id]?.[kind] : undefined,
    )

    const currentReport = getCurrentReport<AnalysisReportMap[K]>(report, activeDocument)

    return {
        activeDocument,
        report,
        currentReport,
        isStale: Boolean(report && !currentReport),
        hasCurrentReport: currentReport !== undefined,
    }
}
