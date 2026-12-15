// Deriva la disponibilità delle azioni dal contesto corrente del workspace.
import { useActiveDocument } from "@/hooks/useActiveDocument"

import { useAnalysisStore } from "@/stores/analysisStore"
import { useGenerationStore } from "@/stores/generationStore"
import { useLibraryStore } from "@/stores/libraryStore"

import { useCompilerClientStore } from "@/stores/compilerClientStore"
import { useCompilerOperationStore } from "@/stores/compilerOperationStore"

import { EMPTY_EXCLUDED_CASE_KEYS } from "@/features/generation/utils/generationUtils"

import {
    getCompilerAvailability,
    type CompilerAvailability,
} from "@/services/compiler/compilerAvailability"

export function useCompilerAvailability(): CompilerAvailability {
    const document = useActiveDocument()

    const documentId = document?.id

    const analysis = useAnalysisStore((state) =>
        documentId ? state.reports[documentId] : undefined,
    )

    const analysisStatus = useAnalysisStore((state) =>
        documentId ? state.analysisStatuses[documentId] : undefined,
    )

    const storedSelection = useGenerationStore((state) =>
        documentId ? state.selections[documentId] : undefined,
    )

    const clientAvailable = useCompilerClientStore((state) => state.client !== null)

    const compilerBusy = useCompilerOperationStore((state) => state.operation?.status === "running")

    const libraryDiscoveryBusy = useLibraryStore((state) =>
        state.libraries.some((library) => library.status === "LOADING"),
    )

    const generationId = analysis?.generation?.generationId

    const excludedCaseKeys =
        storedSelection && storedSelection.generationId === generationId
            ? storedSelection.excludedCaseKeys
            : EMPTY_EXCLUDED_CASE_KEYS

    return getCompilerAvailability({
        document,

        analysis,

        analysisStatus,

        clientAvailable,

        isBusy: compilerBusy || libraryDiscoveryBusy,

        excludedCaseKeys,
    })
}
