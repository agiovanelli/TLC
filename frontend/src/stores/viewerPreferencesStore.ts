import { create } from "zustand"

import type { DiagnosticCategoryFilter, DiagnosticFilter } from "@/types/diagnostic"
import type { SymbolKindFilter } from "@/types/symbol"

import type { GraphDirection } from "@/types/graph"

import type { DataFlowViewMode } from "@/types/dataFlow"

import type { CoverageKindFilter, CoverageStatusFilter, ResultsViewMode } from "@/types/coverage"

import type { ExecutionStatusFilter, ExecutionInspection } from "@/types/execution"

interface DiagnosticsPreferences {
    searchQuery: string
    severityFilter: DiagnosticFilter
    categoryFilter: DiagnosticCategoryFilter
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

interface ResultsPreferences {
    searchQuery: string

    selectedTestId: string | null

    statusFilter: ExecutionStatusFilter
}

interface CoveragePreferences {
    searchQuery: string

    selectedTestId: string | null

    kindFilter: CoverageKindFilter

    statusFilter: CoverageStatusFilter
}

interface ViewerPreferencesState {
    diagnostics: DiagnosticsPreferences
    tokens: TokensPreferences
    symbols: SymbolsPreferences
    ast: GraphViewerPreferences
    cfg: CFGPreferences
    dataFlow: DataFlowPreferences
    results: ResultsPreferences
    resultsViewMode: ResultsViewMode
    coverage: CoveragePreferences
    executionInspection: ExecutionInspection | null

    setExecutionInspection: (inspection: ExecutionInspection | null) => void

    clearExecutionInspection: (documentId?: string) => void

    inspectExecutionCase: (inspection: ExecutionInspection) => void

    setResultsViewMode: (mode: ResultsViewMode) => void

    setCoverageSearchQuery: (query: string) => void

    setCoverageSelectedTest: (testId: string | null) => void

    setCoverageKindFilter: (kind: CoverageKindFilter) => void

    setCoverageStatusFilter: (status: CoverageStatusFilter) => void

    setResultsSearchQuery: (query: string) => void

    setResultsSelectedTest: (testId: string | null) => void

    setResultsStatusFilter: (status: ExecutionStatusFilter) => void

    setDataFlowSearchQuery: (query: string) => void

    setDataFlowDirection: (direction: GraphDirection) => void

    setDataFlowShowMinimap: (show: boolean) => void

    setDataFlowSelectedTest: (testId: string | null) => void

    setDataFlowSelectedSymbol: (symbolId: string | null) => void

    setDataFlowViewMode: (mode: DataFlowViewMode) => void

    setDiagnosticSearchQuery: (query: string) => void

    setSeverityFilter: (filter: DiagnosticFilter) => void

    setDiagnosticCategoryFilter: (filter: DiagnosticCategoryFilter) => void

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

    setCFGShowCoverage: (showCoverage: boolean) => void

    setDataFlowShowCoverage: (showCoverage: boolean) => void
}

interface GraphViewerPreferences {
    searchQuery: string
    direction: GraphDirection
    showMinimap: boolean
}

interface CFGPreferences extends GraphViewerPreferences {
    selectedTestId: string | null
    showCoverage: boolean
}

interface DataFlowPreferences extends GraphViewerPreferences {
    selectedTestId: string | null
    selectedSymbolId: string | null
    viewMode: DataFlowViewMode
    showCoverage: boolean
}

const DEFAULT_DIAGNOSTICS_PREFERENCES: DiagnosticsPreferences = {
    searchQuery: "",
    severityFilter: "all",
    categoryFilter: "all",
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
    showCoverage: false,
}

const DEFAULT_DATA_FLOW_PREFERENCES: DataFlowPreferences = {
    ...DEFAULT_GRAPH_PREFERENCES,
    selectedTestId: null,
    selectedSymbolId: null,
    viewMode: "graph",
    showCoverage: false,
}

const DEFAULT_RESULTS_PREFERENCES: ResultsPreferences = {
    searchQuery: "",

    selectedTestId: null,

    statusFilter: "all",
}

const DEFAULT_COVERAGE_PREFERENCES: CoveragePreferences = {
    searchQuery: "",

    selectedTestId: null,

    kindFilter: "all",

    statusFilter: "all",
}

// Le preferenze di visualizzazione sono separate dai report del compilatore.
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

    dataFlow: {
        ...DEFAULT_DATA_FLOW_PREFERENCES,
    },

    results: {
        ...DEFAULT_RESULTS_PREFERENCES,
    },

    resultsViewMode: "execution",

    coverage: {
        ...DEFAULT_COVERAGE_PREFERENCES,
    },

    executionInspection: null,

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

    setDiagnosticCategoryFilter: (filter) =>
        set((state) => ({
            diagnostics: {
                ...state.diagnostics,
                categoryFilter: filter,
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

    setDataFlowSearchQuery: (query) =>
        set((state) => ({
            dataFlow: {
                ...state.dataFlow,
                searchQuery: query,
            },
        })),

    setDataFlowDirection: (direction) =>
        set((state) => ({
            dataFlow: {
                ...state.dataFlow,
                direction,
            },
        })),

    setDataFlowShowMinimap: (show) =>
        set((state) => ({
            dataFlow: {
                ...state.dataFlow,
                showMinimap: show,
            },
        })),

    // Il simbolo selezionato appartiene al test precedente e va azzerato.
    setDataFlowSelectedTest: (testId) =>
        set((state) => ({
            dataFlow: {
                ...state.dataFlow,

                selectedTestId: testId,

                selectedSymbolId: null,
            },
        })),

    setDataFlowSelectedSymbol: (symbolId) =>
        set((state) => ({
            dataFlow: {
                ...state.dataFlow,
                selectedSymbolId: symbolId,
            },
        })),

    setDataFlowViewMode: (mode) =>
        set((state) => ({
            dataFlow: {
                ...state.dataFlow,
                viewMode: mode,
            },
        })),

    setResultsSearchQuery: (query) =>
        set((state) => ({
            results: {
                ...state.results,
                searchQuery: query,
            },
        })),

    setResultsSelectedTest: (testId) =>
        set((state) => ({
            results: {
                ...state.results,
                selectedTestId: testId,
            },
        })),

    setResultsStatusFilter: (status) =>
        set((state) => ({
            results: {
                ...state.results,
                statusFilter: status,
            },
        })),

    setResultsViewMode: (mode) =>
        set({
            resultsViewMode: mode,
        }),

    setCoverageSearchQuery: (query) =>
        set((state) => ({
            coverage: {
                ...state.coverage,
                searchQuery: query,
            },
        })),

    setCoverageSelectedTest: (testId) =>
        set((state) => ({
            coverage: {
                ...state.coverage,
                selectedTestId: testId,
            },
        })),

    setCoverageKindFilter: (kind) =>
        set((state) => ({
            coverage: {
                ...state.coverage,
                kindFilter: kind,
            },
        })),

    setCoverageStatusFilter: (status) =>
        set((state) => ({
            coverage: {
                ...state.coverage,
                statusFilter: status,
            },
        })),

    setExecutionInspection: (inspection) =>
        set({
            executionInspection: inspection,
        }),

    // Invalida i dettagli di esecuzione senza interferire con altri documenti.
    clearExecutionInspection: (documentId) =>
        set((state) => {
            if (
                !state.executionInspection ||
                (documentId !== undefined && state.executionInspection.documentId !== documentId)
            ) {
                return state
            }

            return { executionInspection: null }
        }),

    // Apre i risultati del caso selezionato rimuovendo i filtri incompatibili.
    inspectExecutionCase: (inspection) =>
        set((state) => ({
            executionInspection: inspection,

            resultsViewMode: "execution",

            results: {
                ...state.results,

                selectedTestId: inspection.testId,

                statusFilter: "all",

                searchQuery: "",
            },
        })),

    setCFGShowCoverage: (showCoverage) =>
        set((state) => ({
            cfg: {
                ...state.cfg,
                showCoverage,
            },
        })),

    setDataFlowShowCoverage: (showCoverage) =>
        set((state) => ({
            dataFlow: {
                ...state.dataFlow,
                showCoverage,
            },
        })),
}))
