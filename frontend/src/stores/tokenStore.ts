import { create } from "zustand"

import type { TokenReport } from "@/types/token"

interface TokenState {

    reports: Record<string, TokenReport>

    searchQuery: string

    showHiddenTokens: boolean

    setReport: (
        report: TokenReport
    ) => void

    clearReport: (
        documentId: string
    ) => void

    clearAllReports: () => void

    setSearchQuery: (
        query: string
    ) => void

    setShowHiddenTokens: (
        show: boolean
    ) => void
}

export const useTokenStore = create<TokenState>((set) => ({

    reports: {},

    searchQuery: "",

    showHiddenTokens: false,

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

    setSearchQuery: (query) =>

        set({
            searchQuery: query,
        }),

    setShowHiddenTokens: (show) =>

        set({
            showHiddenTokens: show,
        }),
}))