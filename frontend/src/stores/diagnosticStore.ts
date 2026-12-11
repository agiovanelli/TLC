import { create } from "zustand"

import type {
    DiagnosticReport,
    DiagnosticFilter,
} from "@/types/diagnostic"

interface DiagnosticState {

    reports: Record<string, DiagnosticReport>

    severityFilter: DiagnosticFilter

    searchQuery: string

    setReport: (
        report: DiagnosticReport
    ) => void

    clearReport: (
        documentId: string
    ) => void

    clearAllReports: () => void

    setSeverityFilter: (
        filter: DiagnosticFilter
    ) => void

    setSearchQuery: (
        query: string
    ) => void
}

export const useDiagnosticStore = create<DiagnosticState>((set) => ({

    reports: {},

    severityFilter: "all",

    searchQuery: "",

    setReport: (report) =>

        set((state) => ({
            reports: {
                ...state.reports,
                [report.documentId]: report,
            },
        })),

    clearReport: (documentId) =>

        set((state) => {

            const reports = { ...state.reports }

            delete reports[documentId]

            return { reports }
        }),

    clearAllReports: () =>

        set({
            reports: {},
        }),

    setSeverityFilter: (filter) =>

        set({
            severityFilter: filter,
        }),

    setSearchQuery: (query) =>

        set({
            searchQuery: query,
        }),
}))