import { create } from "zustand"

import type { GenerationConfiguration } from "@/types/generation"

// Le esclusioni appartengono a una generazione precisa; di default tutti i casi sono selezionati.
interface GenerationSelection {
    generationId: string

    excludedCaseKeys: readonly string[]
}

interface GenerationState {
    configuration: GenerationConfiguration

    selections: Record<string, GenerationSelection>

    updateConfiguration: (configuration: Partial<GenerationConfiguration>) => void

    setCasesSelected: (
        documentId: string,
        generationId: string,
        caseKeys: readonly string[],
        selected: boolean,
    ) => void

    clearDocumentSelection: (documentId: string) => void

    clearSelections: () => void

    resetConfiguration: () => void
}

const DEFAULT_CONFIGURATION: GenerationConfiguration = {
    strategy: "COMBINED",

    maxCasesPerTest: 100,
}

export const useGenerationStore = create<GenerationState>((set) => ({
    configuration: {
        ...DEFAULT_CONFIGURATION,
    },

    selections: {},

    // Accetta solo limiti interi positivi.
    updateConfiguration: (configuration) =>
        set((state) => {
            const next = {
                ...state.configuration,
                ...configuration,
            }

            if (!Number.isSafeInteger(next.maxCasesPerTest) || next.maxCasesPerTest < 1) {
                return state
            }

            return {
                configuration: next,
            }
        }),

    // Non riutilizza le esclusioni di una generazione precedente.
    setCasesSelected: (documentId, generationId, caseKeys, selected) =>
        set((state) => {
            const previous = state.selections[documentId]

            const excludedCaseKeys = new Set(
                previous?.generationId === generationId ? previous.excludedCaseKeys : [],
            )

            for (const key of caseKeys) {
                if (selected) {
                    excludedCaseKeys.delete(key)
                } else {
                    excludedCaseKeys.add(key)
                }
            }

            return {
                selections: {
                    ...state.selections,

                    [documentId]: {
                        generationId,

                        excludedCaseKeys: [...excludedCaseKeys],
                    },
                },
            }
        }),

    clearDocumentSelection: (documentId) =>
        set((state) => {
            const selections = {
                ...state.selections,
            }

            delete selections[documentId]

            return {
                selections,
            }
        }),

    clearSelections: () =>
        set({
            selections: {},
        }),

    resetConfiguration: () =>
        set({
            configuration: {
                ...DEFAULT_CONFIGURATION,
            },
        }),
}))
