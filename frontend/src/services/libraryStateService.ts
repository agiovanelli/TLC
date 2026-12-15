import { useAnalysisStore } from "@/stores/analysisStore"
import { useFunctionStore } from "@/stores/functionStore"
import { useLibraryStore } from "@/stores/libraryStore"
import { useGenerationStore } from "@/stores/generationStore"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

// Coordina le invalidazioni tra store quando cambia il contesto delle librerie.
export function invalidateLibraryDependentState(): void {
    useAnalysisStore.getState().invalidateLibraryDependentReports()

    useFunctionStore.getState().clearFunctions()

    useLibraryStore.getState().resetLibraryAnalysis()

    useGenerationStore.getState().clearSelections()

    useViewerPreferencesStore.getState().clearExecutionInspection()
}
