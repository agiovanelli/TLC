// Acquisisce il contesto della richiesta e verifica che sia ancora utilizzabile.
import { useDocumentStore } from "@/stores/documentStore"
import { useLibraryStore } from "@/stores/libraryStore"
import { useAnalysisStore } from "@/stores/analysisStore"

import type { CompilerContext, CompilerSource, CompilerLibrary } from "@/types/compiler"

export function createCompilerContext(documentId: string): CompilerContext | undefined {
    const document = useDocumentStore.getState().documents.find((item) => item.id === documentId)

    if (!document) {
        return undefined
    }

    const source: CompilerSource = {
        documentId: document.id,

        documentName: document.name,

        sourceContent: document.content,
    }

    const libraries: CompilerLibrary[] = useLibraryStore.getState().libraries.map((library) => ({
        libraryId: library.id,

        libraryName: library.name,

        file: library.file,
    }))

    const libraryRevision = useAnalysisStore.getState().libraryRevision

    return {
        source,

        libraries,

        libraryRevision,
    }
}

export function isCompilerContextCurrent(context: CompilerContext): boolean {
    const document = useDocumentStore
        .getState()
        .documents.find((item) => item.id === context.source.documentId)

    if (!document) {
        return false
    }

    if (document.content !== context.source.sourceContent) {
        return false
    }

    const currentLibraryRevision = useAnalysisStore.getState().libraryRevision

    return currentLibraryRevision === context.libraryRevision
}
