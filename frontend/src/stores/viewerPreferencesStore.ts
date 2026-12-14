import { create } from "zustand"

import type { DiagnosticFilter } from "@/types/diagnostic"
import type { SymbolKindFilter } from "@/types/symbol"

interface DiagnosticsPreferences {
    searchQuery: string
    severityFilter: DiagnosticFilter
}

interface TokensPreferences {
    searchQuery: string
    showHiddenTokens: boolean
}

interface SymbolsPreferences {
    searchQuery: string
    kindFilter: SymbolKindFilter
    scopeFilter: string | null
}

interface ViewerPreferencesState {
    diagnostics: DiagnosticsPreferences
    tokens: TokensPreferences
    symbols: SymbolsPreferences

    setDiagnosticSearchQuery: (query: string) => void

    setSeverityFilter: (filter: DiagnosticFilter) => void

    setTokenSearchQuery: (query: string) => void

    setShowHiddenTokens: (show: boolean) => void

    setSymbolSearchQuery: (query: string) => void

    setKindFilter: (filter: SymbolKindFilter) => void

    setScopeFilter: (scopeId: string | null) => void

    resetSymbolFilters: () => void
}

const DEFAULT_DIAGNOSTICS_PREFERENCES: DiagnosticsPreferences = {
    searchQuery: "",
    severityFilter: "all",
}

const DEFAULT_TOKENS_PREFERENCES: TokensPreferences = {
    searchQuery: "",
    showHiddenTokens: false,
}

const DEFAULT_SYMBOLS_PREFERENCES: SymbolsPreferences = {
    searchQuery: "",
    kindFilter: "all",
    scopeFilter: null,
}

export const useViewerPreferencesStore = create<ViewerPreferencesState>((set) => ({
    diagnostics: DEFAULT_DIAGNOSTICS_PREFERENCES,

    tokens: DEFAULT_TOKENS_PREFERENCES,

    symbols: DEFAULT_SYMBOLS_PREFERENCES,

    setDiagnosticSearchQuery: (query) =>
        set((state) => ({
            diagnostics: {
                ...state.diagnostics,
                searchQuery: query,
            },
        })),

    setSeverityFilter: (filter) =>
        set((state) => ({
            diagnostics: {
                ...state.diagnostics,
                severityFilter: filter,
            },
        })),

    setTokenSearchQuery: (query) =>
        set((state) => ({
            tokens: {
                ...state.tokens,
                searchQuery: query,
            },
        })),

    setShowHiddenTokens: (show) =>
        set((state) => ({
            tokens: {
                ...state.tokens,
                showHiddenTokens: show,
            },
        })),

    setSymbolSearchQuery: (query) =>
        set((state) => ({
            symbols: {
                ...state.symbols,
                searchQuery: query,
            },
        })),

    setKindFilter: (filter) =>
        set((state) => ({
            symbols: {
                ...state.symbols,
                kindFilter: filter,
            },
        })),

    setScopeFilter: (scopeId) =>
        set((state) => ({
            symbols: {
                ...state.symbols,
                scopeFilter: scopeId,
            },
        })),

    resetSymbolFilters: () =>
        set({
            symbols: DEFAULT_SYMBOLS_PREFERENCES,
        }),
}))
