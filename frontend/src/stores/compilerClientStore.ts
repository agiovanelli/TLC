import { create } from "zustand"

import type { CompilerClient } from "@/services/compiler/compilerClient"

interface CompilerClientState {
    client: CompilerClient | null

    setClient: (client: CompilerClient) => void

    clearClient: () => void
}

export const useCompilerClientStore = create<CompilerClientState>((set) => ({
    client: null,

    setClient: (client) =>
        set({
            client,
        }),

    clearClient: () =>
        set({
            client: null,
        }),
}))
