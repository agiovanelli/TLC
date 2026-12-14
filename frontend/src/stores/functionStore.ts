import { create } from "zustand"

import { useLibraryStore } from "@/stores/libraryStore"

import {
    getValidFunctionNodeIds,
    getLibraryNodeId,
    getClassNodeId,
} from "@/features/functions/utils/functionUtils"

import type { FunctionDescriptor } from "@/types/function"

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

    removeLibraryFunctions: (libraryId: string) => void

    clearFunctions: () => void
}

export const useFunctionStore = create<FunctionState>((set) => ({
    functions: [],

    selectedFunctionId: null,

    searchQuery: "",

    expandedNodes: [],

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

    removeLibraryFunctions: (libraryId) =>
        set((state) => {
            const removedNodes = new Set([
                getLibraryNodeId(libraryId),

                ...state.functions
                    .filter((fn) => fn.libraryId === libraryId)
                    .map((fn) => getClassNodeId(libraryId, fn.className)),
            ])

            const functions = state.functions.filter((fn) => fn.libraryId !== libraryId)

            return {
                functions,

                selectedFunctionId: functions.some((fn) => fn.id === state.selectedFunctionId)
                    ? state.selectedFunctionId
                    : null,

                expandedNodes: state.expandedNodes.filter((id) => !removedNodes.has(id)),
            }
        }),

    clearFunctions: () =>
        set({
            functions: [],
            selectedFunctionId: null,
            expandedNodes: [],
        }),
}))
