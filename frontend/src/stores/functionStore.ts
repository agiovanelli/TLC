import { create } from "zustand"

import type {
    FunctionDescriptor,
} from "@/types/function"

interface FunctionState {

    functions: FunctionDescriptor[]

    selectedFunctionId: string | null

    searchQuery: string

    expandedNodes: string[]

    setFunctions: (
        functions: FunctionDescriptor[]
    ) => void

    setSelectedFunction: (
        id: string | null
    ) => void

    setSearchQuery: (
        query: string
    ) => void

    toggleNode: (
        id: string
    ) => void

    expandNodes: (
        ids: string[]
    ) => void

    collapseAll: () => void

    removeLibraryFunctions: (
        libraryId: string
    ) => void

    clearFunctions: () => void
}

export const useFunctionStore = create<FunctionState>((set) => ({

    functions: [],

    selectedFunctionId: null,

    searchQuery: "",

    expandedNodes: [],

    setFunctions: (functions) =>

        set((state) => ({
            functions,

            selectedFunctionId: functions.some(
                (fn) => fn.id === state.selectedFunctionId
            )
                ? state.selectedFunctionId
                : null,
        })),

    setSelectedFunction: (id) =>

        set({
            selectedFunctionId: id,
        }),

    setSearchQuery: (query) =>

        set({
            searchQuery: query,
        }),

    toggleNode: (id) =>

        set((state) => ({
            expandedNodes: state.expandedNodes.includes(id)

                ? state.expandedNodes.filter(
                    (nodeId) => nodeId !== id
                )

                : [...state.expandedNodes, id],
        })),

    expandNodes: (ids) =>

        set({
            expandedNodes: ids,
        }),

    collapseAll: () =>

        set({
            expandedNodes: [],
        }),

    removeLibraryFunctions: (libraryId) =>

        set((state) => {

            const functions = state.functions.filter(
                (fn) => fn.libraryId !== libraryId
            )

            return {
                functions,

                selectedFunctionId: functions.some(
                    (fn) => fn.id === state.selectedFunctionId
                )
                    ? state.selectedFunctionId
                    : null,
            }
        }),

    clearFunctions: () =>

        set({
            functions: [],
            selectedFunctionId: null,
            expandedNodes: [],
        }),
}))