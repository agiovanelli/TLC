import { create } from "zustand"

import type { DiagnosticFilter } from "@/types/diagnostic"
import type { SymbolKindFilter } from "@/types/symbol"

import type { GraphDirection } from "@/types/graph"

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
    ast: GraphViewerPreferences
    cfg: CFGPreferences

    setDiagnosticSearchQuery: (query: string) => void

    setSeverityFilter: (filter: DiagnosticFilter) => void

    setTokenSearchQuery: (query: string) => void

    setShowHiddenTokens: (show: boolean) => void

    setSymbolSearchQuery: (query: string) => void

    setKindFilter: (filter: SymbolKindFilter) => void

    setScopeFilter: (scopeId: string | null) => void

    resetSymbolFilters: () => void

    setASTSearchQuery: (query: string) => void

    setASTDirection: (direction: GraphDirection) => void

    setASTShowMinimap: (show: boolean) => void

    setCFGSearchQuery: (query: string) => void

    setCFGDirection: (direction: GraphDirection) => void

    setCFGShowMinimap: (show: boolean) => void

    setCFGSelectedTest: (testId: string | null) => void
}

interface GraphViewerPreferences {
    searchQuery: string

    direction: GraphDirection

    showMinimap: boolean
}

interface CFGPreferences extends GraphViewerPreferences {
    selectedTestId: string | null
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

const DEFAULT_GRAPH_PREFERENCES: GraphViewerPreferences = {
    searchQuery: "",

    direction: "DOWN",

    showMinimap: true,
}

const DEFAULT_CFG_PREFERENCES: CFGPreferences = {
    ...DEFAULT_GRAPH_PREFERENCES,

    selectedTestId: null,
}

export const useViewerPreferencesStore = create<ViewerPreferencesState>((set) => ({
    diagnostics: DEFAULT_DIAGNOSTICS_PREFERENCES,

    tokens: DEFAULT_TOKENS_PREFERENCES,

    symbols: DEFAULT_SYMBOLS_PREFERENCES,

    ast: {
        ...DEFAULT_GRAPH_PREFERENCES,
    },

    cfg: {
        ...DEFAULT_CFG_PREFERENCES,
    },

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

    setASTSearchQuery: (query) =>
        set((state) => ({
            ast: {
                ...state.ast,
                searchQuery: query,
            },
        })),

    setASTDirection: (direction) =>
        set((state) => ({
            ast: {
                ...state.ast,
                direction,
            },
        })),

    setASTShowMinimap: (show) =>
        set((state) => ({
            ast: {
                ...state.ast,
                showMinimap: show,
            },
        })),

    setCFGSearchQuery: (query) =>
        set((state) => ({
            cfg: {
                ...state.cfg,
                searchQuery: query,
            },
        })),

    setCFGDirection: (direction) =>
        set((state) => ({
            cfg: {
                ...state.cfg,
                direction,
            },
        })),

    setCFGShowMinimap: (show) =>
        set((state) => ({
            cfg: {
                ...state.cfg,
                showMinimap: show,
            },
        })),

    setCFGSelectedTest: (testId) =>
        set((state) => ({
            cfg: {
                ...state.cfg,
                selectedTestId: testId,
            },
        })),
}))
