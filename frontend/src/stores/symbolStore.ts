import { create } from "zustand"

import type {
    SymbolReport,
    SymbolKindFilter,
} from "@/types/symbol"

interface SymbolState {

    reports: Record<string, SymbolReport>

    searchQuery: string

    kindFilter: SymbolKindFilter

    scopeFilter: string | null

    setReport: (
        report: SymbolReport
    ) => void

    clearReport: (
        documentId: string
    ) => void

    clearAllReports: () => void

    setSearchQuery: (
        query: string
    ) => void

    setKindFilter: (
        filter: SymbolKindFilter
    ) => void

    setScopeFilter: (
        scopeId: string | null
    ) => void

    resetFilters: () => void
}

export const useSymbolStore = create<SymbolState>((set) => ({

    reports: {},

    searchQuery: "",

    kindFilter: "all",

    scopeFilter: null,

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

    setKindFilter: (filter) =>

        set({
            kindFilter: filter,
        }),

    setScopeFilter: (scopeId) =>

        set({
            scopeFilter: scopeId,
        }),

    resetFilters: () =>

        set({
            searchQuery: "",
            kindFilter: "all",
            scopeFilter: null,
        }),
}))