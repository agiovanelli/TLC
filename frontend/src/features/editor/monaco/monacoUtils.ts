import type * as monaco from "monaco-editor"

import { getMonacoRuntime } from "./monacoRuntime"

import type { SourceDocument } from "@/types/document"
import type { SourceRange } from "@/types/source"

// Ogni documento mantiene un modello distinto anche se il nome coincide.
export function getDocumentPath(document: SourceDocument): string {
    return `inmemory://workspace/${document.id}/${encodeURIComponent(document.name)}`
}

export function getDocumentUri(document: SourceDocument) {
    return getMonacoRuntime()?.Uri.parse(getDocumentPath(document)) ?? null
}

export function getDocumentModel(document: SourceDocument) {
    const runtime = getMonacoRuntime()
    const uri = getDocumentUri(document)

    return runtime && uri ? runtime.editor.getModel(uri) : null
}

export function isWorkspaceModel(model: monaco.editor.ITextModel): boolean {
    return model.uri.scheme === "inmemory" && model.uri.authority === "workspace"
}

export function getModelDocumentId(model: monaco.editor.ITextModel): string | undefined {
    if (!isWorkspaceModel(model)) {
        return undefined
    }

    return model.uri.path.split("/")[1] || undefined
}

export function validateSourceRange(model: monaco.editor.ITextModel, range: SourceRange) {
    return model.validateRange({
        startLineNumber: range.start.line,
        startColumn: range.start.column,
        endLineNumber: range.end.line,
        endColumn: range.end.column,
    })
}

export function disposeDocumentModel(model: monaco.editor.ITextModel | null): void {
    if (!model || model.isDisposed()) {
        return
    }

    if (!model.isAttachedToEditor()) {
        model.dispose()
        return
    }

    // Attende che il modello venga scollegato prima di eliminarlo.
    const attachmentListener = model.onDidChangeAttached(() => {
        if (model.isAttachedToEditor()) {
            return
        }

        attachmentListener.dispose()
        disposalListener.dispose()

        queueMicrotask(() => {
            if (!model.isDisposed() && !model.isAttachedToEditor()) {
                model.dispose()
            }
        })
    })

    const disposalListener = model.onWillDispose(() => {
        attachmentListener.dispose()
        disposalListener.dispose()
    })
}
