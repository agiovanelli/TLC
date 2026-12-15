import { create } from "zustand"

import { useLibraryStore } from "@/stores/libraryStore"

import { getValidFunctionNodeIds } from "@/features/functions/utils/functionUtils"

import type { FunctionDescriptor } from "@/types/function"

// Registro delle funzioni disponibili e stato di navigazione del relativo albero.
interface FunctionState {
    functions: FunctionDescriptor[]

    selectedFunctionId: string | null

    searchQuery: string

    expandedNodes: string[]

    setFunctions: (functions: FunctionDescriptor[]) => void

    setSelectedFunction: (id: string | null) => void

    setSearchQuery: (query: string) => void

    toggleNode: (id: string) => void

    expandNodes: (ids: string[]) => void

    collapseAll: () => void

    clearFunctions: () => void
}

export const useFunctionStore = create<FunctionState>((set) => ({
    functions: [],

    selectedFunctionId: null,

    searchQuery: "",

    expandedNodes: [],

    // Conserva solamente selezioni e nodi ancora validi dopo la discovery.
    setFunctions: (functions) =>
        set((state) => {
            const libraries = useLibraryStore.getState().libraries

            const validNodes = getValidFunctionNodeIds(functions, libraries)

            return {
                functions,

                selectedFunctionId: functions.some((fn) => fn.id === state.selectedFunctionId)
                    ? state.selectedFunctionId
                    : null,

                expandedNodes: state.expandedNodes.filter((id) => validNodes.has(id)),
            }
        }),

    setSelectedFunction: (id) =>
        set((state) => ({
            selectedFunctionId:
                id !== null && state.functions.some((fn) => fn.id === id) ? id : null,
        })),

    setSearchQuery: (query) =>
        set({
            searchQuery: query,
        }),

    toggleNode: (id) =>
        set((state) => ({
            expandedNodes: state.expandedNodes.includes(id)
                ? state.expandedNodes.filter((nodeId) => nodeId !== id)
                : [...state.expandedNodes, id],
        })),

    expandNodes: (ids) =>
        set({
            expandedNodes: [...new Set(ids)],
        }),

    collapseAll: () =>
        set({
            expandedNodes: [],
        }),

    clearFunctions: () =>
        set({
            functions: [],
            selectedFunctionId: null,
            expandedNodes: [],
        }),
}))
