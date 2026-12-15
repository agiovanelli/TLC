// Verifica la coerenza tra librerie richieste, esiti e funzioni disponibili.
import type { LibraryDiscoveryRequest, LibraryDiscoveryResponse } from "@/types/compiler"

import type { LibraryAnalysisResult } from "@/types/library"

import type { FunctionDescriptor } from "@/types/function"

function validateLibraryResults(
    request: LibraryDiscoveryRequest,
    results: readonly LibraryAnalysisResult[],
): boolean {
    const requestedLibraryIds = new Set(request.libraries.map((library) => library.libraryId))

    if (requestedLibraryIds.size !== request.libraries.length) {
        return false
    }

    if (results.length !== requestedLibraryIds.size) {
        return false
    }

    const receivedLibraryIds = new Set<string>()

    for (const result of results) {
        if (
            !requestedLibraryIds.has(result.libraryId) ||
            receivedLibraryIds.has(result.libraryId)
        ) {
            return false
        }

        receivedLibraryIds.add(result.libraryId)

        if (result.status !== "READY" && result.status !== "ERROR") {
            return false
        }

        const hasErrors = result.diagnostics.some((diagnostic) => diagnostic.severity === "error")

        if (result.status === "READY" && hasErrors) {
            return false
        }

        if (result.status === "ERROR" && !hasErrors) {
            return false
        }
    }

    return true
}

function validateFunctionDescriptors(
    functions: readonly FunctionDescriptor[],
    libraries: readonly LibraryAnalysisResult[],
): boolean {
    const readyLibraryIds = new Set(
        libraries
            .filter((library) => library.status === "READY")
            .map((library) => library.libraryId),
    )

    const functionIds = new Set<string>()

    for (const fn of functions) {
        if (!fn.id.trim()) {
            return false
        }

        if (functionIds.has(fn.id)) {
            return false
        }

        functionIds.add(fn.id)

        if (!readyLibraryIds.has(fn.libraryId)) {
            return false
        }

        if (!fn.name.trim() || !fn.className.trim() || !fn.javaReturnType.trim()) {
            return false
        }

        for (const parameter of fn.parameters) {
            if (!parameter.javaType.trim()) {
                return false
            }
        }
    }

    return true
}

export function validateLibraryDiscoveryResponse(
    request: LibraryDiscoveryRequest,
    response: LibraryDiscoveryResponse,
): boolean {
    if (response.requestId !== request.requestId) {
        return false
    }

    if (response.libraryRevision !== request.libraryRevision) {
        return false
    }

    if (!validateLibraryResults(request, response.libraries)) {
        return false
    }

    return validateFunctionDescriptors(response.functions, response.libraries)
}
