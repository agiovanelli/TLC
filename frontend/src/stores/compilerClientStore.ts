import { create } from "zustand"

import { invalidateLibraryDependentState } from "@/services/libraryStateService"

import type { CompilerClient } from "@/services/compiler/compilerClient"

interface CompilerClientState {
    client: CompilerClient | null

    setClient: (client: CompilerClient) => void

    clearClient: () => void
}

export const useCompilerClientStore = create<CompilerClientState>((set, get) => ({
    client: null,

    setClient: (client) => {
        if (get().client === client) {
            return
        }

        set({
            client,
        })

        invalidateLibraryDependentState()
    },

    clearClient: () => {
        if (get().client === null) {
            return
        }

        set({
            client: null,
        })

        invalidateLibraryDependentState()
    },
}))
