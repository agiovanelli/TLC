import { create } from "zustand"

import { invalidateLibraryDependentState } from "@/services/libraryStateService"

import type { CompilerClient } from "@/services/compiler/compilerClient"

// Il client concreto viene fornito durante l’integrazione con il backend.
interface CompilerClientState {
    client: CompilerClient | null

    setClient: (client: CompilerClient) => void

    clearClient: () => void
}

export const useCompilerClientStore = create<CompilerClientState>((set, get) => ({
    client: null,

    // I report e le funzioni del client precedente non sono più affidabili.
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
