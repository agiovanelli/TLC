import type { SourceDocument } from "@/types/document"

// Crea un documento indipendente per ogni scenario di test.
export function createDocumentFixture(overrides: Partial<SourceDocument> = {}): SourceDocument {
    const content = 'TEST "Example"\n    ASTRUE TRUE\nEND'

    return {
        id: "document-1",
        name: "example.test",
        content,
        savedContent: content,
        ...overrides,
    }
}
