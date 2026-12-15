import { useLibraryStore } from "@/stores/libraryStore"
import { useFunctionStore } from "@/stores/functionStore"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useCompilerClientStore } from "@/stores/compilerClientStore"

import { notify } from "@/services/notificationService"
import { invalidateLibraryDependentState } from "@/services/libraryStateService"

import { validateLibraryDiscoveryResponse } from "./libraryDiscoveryValidator"

import { useCompilerOperationStore } from "@/stores/compilerOperationStore"

import type { CompilerClient } from "./compilerClient"

import type { LibraryDiscoveryRequest } from "@/types/compiler"

interface ActiveLibraryDiscovery {
    request: LibraryDiscoveryRequest

    client: CompilerClient

    controller: AbortController

    unsubscribe: () => void
}

let activeDiscovery: ActiveLibraryDiscovery | null = null

// --------------------------------------------
// Ciclo di vita della discovery
// --------------------------------------------

function isDiscoveryContextCurrent(discovery: ActiveLibraryDiscovery): boolean {
    const currentRevision = useAnalysisStore.getState().libraryRevision

    const currentClient = useCompilerClientStore.getState().client

    return (
        currentRevision === discovery.request.libraryRevision && currentClient === discovery.client
    )
}

function isDiscoveryCurrent(discovery: ActiveLibraryDiscovery): boolean {
    return (
        activeDiscovery === discovery &&
        !discovery.controller.signal.aborted &&
        isDiscoveryContextCurrent(discovery)
    )
}

function releaseDiscovery(discovery: ActiveLibraryDiscovery): void {
    if (activeDiscovery !== discovery) {
        return
    }

    activeDiscovery = null

    discovery.unsubscribe()
}

function abortDiscovery(discovery: ActiveLibraryDiscovery): void {
    if (activeDiscovery !== discovery) {
        return
    }

    releaseDiscovery(discovery)

    discovery.controller.abort()
}

function discardObsoleteDiscovery(discovery: ActiveLibraryDiscovery): void {
    if (activeDiscovery === discovery && !isDiscoveryContextCurrent(discovery)) {
        abortDiscovery(discovery)
    }
}

// --------------------------------------------
// Creazione della richiesta
// --------------------------------------------

function createDiscoveryRequest(): LibraryDiscoveryRequest {
    const libraries = useLibraryStore.getState().libraries.map((library) => ({
        libraryId: library.id,

        libraryName: library.name,

        file: library.file,
    }))

    return {
        requestId: crypto.randomUUID(),

        libraryRevision: useAnalysisStore.getState().libraryRevision,

        libraries,
    }
}

// --------------------------------------------
// Gestione degli errori
// --------------------------------------------

function handleDiscoveryFailure(discovery: ActiveLibraryDiscovery, message: string): void {
    if (!isDiscoveryCurrent(discovery)) {
        return
    }

    useLibraryStore.getState().resetLibraryAnalysis()

    useFunctionStore.getState().clearFunctions()

    notify.error("Library discovery failed", message)
}

// --------------------------------------------
// Operazione di discovery
// --------------------------------------------

export async function discoverLibraries(): Promise<boolean> {
    if (activeDiscovery) {
        return false
    }

    if (useCompilerOperationStore.getState().isOperationRunning()) {
        return false
    }

    const libraryState = useLibraryStore.getState()

    const requiresDiscovery = libraryState.libraries.some(
        (library) => library.status === "PENDING" || library.status === "ERROR",
    )

    if (!requiresDiscovery) {
        return false
    }

    const client = useCompilerClientStore.getState().client

    if (!client) {
        return false
    }

    // Anche una nuova analisi delle stesse librerie può cambiare il registro delle funzioni.
    // Invalida i report prima di acquisire il contesto della nuova richiesta.
    invalidateLibraryDependentState()

    const request = createDiscoveryRequest()

    if (request.libraries.length === 0) {
        return false
    }

    const discovery: ActiveLibraryDiscovery = {
        request,

        client,

        controller: new AbortController(),

        unsubscribe: () => {},
    }

    activeDiscovery = discovery

    // Annulla la richiesta se cambia il contesto delle librerie.
    const unsubscribeAnalysis = useAnalysisStore.subscribe((state, previousState) => {
        if (state.libraryRevision !== previousState.libraryRevision) {
            discardObsoleteDiscovery(discovery)
        }
    })

    // Annulla la richiesta se cambia il client del compilatore.
    const unsubscribeClient = useCompilerClientStore.subscribe((state, previousState) => {
        if (state.client !== previousState.client) {
            discardObsoleteDiscovery(discovery)
        }
    })

    discovery.unsubscribe = () => {
        unsubscribeAnalysis()

        unsubscribeClient()
    }

    try {
        useFunctionStore.getState().clearFunctions()

        useLibraryStore.getState().startLibraryAnalysis()

        if (!isDiscoveryCurrent(discovery)) {
            return false
        }

        const response = await client.discoverLibraries(request, {
            signal: discovery.controller.signal,
        })

        if (!isDiscoveryCurrent(discovery)) {
            return false
        }

        if (!validateLibraryDiscoveryResponse(request, response)) {
            handleDiscoveryFailure(
                discovery,

                "The compiler returned an invalid library discovery response.",
            )

            return false
        }

        const applied = useLibraryStore.getState().applyLibraryAnalysisResults(response.libraries)

        if (!applied) {
            handleDiscoveryFailure(
                discovery,

                "Unable to apply library analysis results.",
            )

            return false
        }

        if (!isDiscoveryCurrent(discovery)) {
            return false
        }

        useFunctionStore.getState().setFunctions([...response.functions])

        const readyCount = response.libraries.filter((library) => library.status === "READY").length

        const failedCount = response.libraries.filter(
            (library) => library.status === "ERROR",
        ).length

        const functionCount = response.functions.length

        if (failedCount > 0) {
            notify.warning(
                "Library discovery completed with errors",

                `${readyCount} libraries ready, ${failedCount} failed, ${functionCount} available functions.`,
            )
        } else {
            notify.success(
                "Library discovery completed",

                `${readyCount} libraries ready, ${functionCount} available functions.`,
            )
        }

        return true
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "An unexpected library discovery error occurred."

        handleDiscoveryFailure(discovery, message)

        return false
    } finally {
        releaseDiscovery(discovery)
    }
}

// --------------------------------------------
// Annullamento
// --------------------------------------------

export function cancelLibraryDiscovery(): boolean {
    const discovery = activeDiscovery

    if (!discovery) {
        return false
    }

    const contextCurrent = isDiscoveryContextCurrent(discovery)

    abortDiscovery(discovery)

    if (contextCurrent) {
        useLibraryStore.getState().resetLibraryAnalysis()

        useFunctionStore.getState().clearFunctions()
    }

    return true
}

export function isLibraryDiscoveryRunning(): boolean {
    return activeDiscovery !== null
}
