import { monaco } from "./monacoSetup"

import type { SourceDocument } from "@/types/document"

export function getDocumentPath(document: SourceDocument): string {
    return `inmemory://workspace/${document.id}/${encodeURIComponent(document.name)}`
}

export function getDocumentUri(document: SourceDocument) {
    return monaco.Uri.parse(getDocumentPath(document))
}

export function getDocumentModel(document: SourceDocument) {
    return monaco.editor.getModel(getDocumentUri(document))
}

export function isWorkspaceModel(model: monaco.editor.ITextModel): boolean {
    return model.uri.scheme === "inmemory" && model.uri.authority === "workspace"
}
