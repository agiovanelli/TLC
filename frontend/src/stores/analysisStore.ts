import { create } from "zustand"

import type { AnalysisKind, AnalysisReportMap, AnalysisReports } from "@/types/analysis"

interface AnalysisState {
    reports: AnalysisReports

    libraryRevision: number

    setReport: <K extends AnalysisKind>(kind: K, report: AnalysisReportMap[K]) => void

    clearDocumentAnalysis: (documentId: string) => void

    clearAllReports: () => void

    invalidateLibraryDependentReports: () => void
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
    reports: {},

    libraryRevision: 0,

    setReport: (kind, report) =>
        set((state) => ({
            reports: {
                ...state.reports,

                [report.documentId]: {
                    ...state.reports[report.documentId],

                    [kind]: report,
                },
            },
        })),

    clearDocumentAnalysis: (documentId) =>
        set((state) => {
            const reports = { ...state.reports }

            delete reports[documentId]

            return { reports }
        }),

    clearAllReports: () =>
        set({
            reports: {},
        }),

    invalidateLibraryDependentReports: () =>
        set((state) => {
            const reports: AnalysisReports = {}

            for (const [documentId, analysis] of Object.entries(state.reports)) {
                if (analysis.tokens || analysis.ast) {
                    reports[documentId] = {
                        tokens: analysis.tokens,
                        ast: analysis.ast,
                    }
                }
            }

            return {
                reports,

                libraryRevision: state.libraryRevision + 1,
            }
        }),
}))
