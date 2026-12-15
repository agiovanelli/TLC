import { useAnalysisStore } from "@/stores/analysisStore"
import { useCompilerClientStore } from "@/stores/compilerClientStore"
import { useCompilerOperationStore } from "@/stores/compilerOperationStore"
import { useDocumentStore } from "@/stores/documentStore"
import { useFunctionStore } from "@/stores/functionStore"
import { useGenerationStore } from "@/stores/generationStore"
import { useLibraryStore } from "@/stores/libraryStore"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"
import { useWorkspaceStore } from "@/stores/workspaceStore"

// Ripristina lo stato iniziale senza eseguire le azioni applicative di invalidazione.
// Le operazioni asincrone devono essere concluse o cancellate prima del ripristino.
export function resetStores(): void {
    useAnalysisStore.setState(useAnalysisStore.getInitialState(), true)
    useCompilerClientStore.setState(useCompilerClientStore.getInitialState(), true)
    useCompilerOperationStore.setState(useCompilerOperationStore.getInitialState(), true)
    useDocumentStore.setState(useDocumentStore.getInitialState(), true)
    useFunctionStore.setState(useFunctionStore.getInitialState(), true)
    useGenerationStore.setState(useGenerationStore.getInitialState(), true)
    useLibraryStore.setState(useLibraryStore.getInitialState(), true)
    useViewerPreferencesStore.setState(useViewerPreferencesStore.getInitialState(), true)
    useWorkspaceStore.setState(useWorkspaceStore.getInitialState(), true)
}
