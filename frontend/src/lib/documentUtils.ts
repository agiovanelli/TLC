import type { SourceDocument } from "@/types/document"

export function isDocumentDirty(document: SourceDocument): boolean {
    return document.content !== document.savedContent
}

export function findActiveDocument(
    documents: SourceDocument[],
    activeDocumentId: string | null,
): SourceDocument | undefined {
    return documents.find((document) => document.id === activeDocumentId)
}
