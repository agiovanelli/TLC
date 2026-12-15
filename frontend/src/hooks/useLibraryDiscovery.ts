// Deriva lo stato della discovery e le condizioni per avviare una nuova richiesta.
import { useLibraryStore } from "@/stores/libraryStore"
import { useFunctionStore } from "@/stores/functionStore"
import { useCompilerClientStore } from "@/stores/compilerClientStore"
import { useCompilerOperationStore } from "@/stores/compilerOperationStore"

export function useLibraryDiscovery() {
    const libraries = useLibraryStore((state) => state.libraries)

    const functionCount = useFunctionStore((state) => state.functions.length)

    const clientAvailable = useCompilerClientStore((state) => state.client !== null)

    const compilerBusy = useCompilerOperationStore((state) => state.operation?.status === "running")

    const pendingCount = libraries.filter((library) => library.status === "PENDING").length

    const loadingCount = libraries.filter((library) => library.status === "LOADING").length

    const readyCount = libraries.filter((library) => library.status === "READY").length

    const errorCount = libraries.filter((library) => library.status === "ERROR").length

    const isDiscovering = loadingCount > 0

    let disabledReason: string | undefined

    if (!clientAvailable) {
        disabledReason = "Compiler client is not available"
    } else if (isDiscovering) {
        disabledReason = "Library discovery is already running"
    } else if (compilerBusy) {
        disabledReason = "Another compiler operation is running"
    } else if (libraries.length === 0) {
        disabledReason = "Import at least one JAR library"
    } else if (pendingCount === 0 && errorCount === 0) {
        disabledReason = "All libraries have already been analyzed"
    }

    return {
        libraries,

        libraryCount: libraries.length,

        functionCount,

        pendingCount,

        loadingCount,

        readyCount,

        errorCount,

        clientAvailable,

        compilerBusy,

        isDiscovering,

        canDiscover: disabledReason === undefined,

        disabledReason,
    }
}
