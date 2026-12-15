// Sincronizza i marker Monaco soltanto con la versione compatibile del sorgente.
import { useEffect } from "react"

import { monaco } from "@/features/editor/monaco/monacoSetup"

import {
    getDocumentModel,
    getModelDocumentId,
    isWorkspaceModel,
} from "@/features/editor/monaco/monacoUtils"

import { useDocumentStore } from "@/stores/documentStore"
import { useAnalysisStore } from "@/stores/analysisStore"

import { applyDiagnosticMarkers, clearDiagnosticMarkers } from "@/services/diagnosticService"

import { getCurrentReport } from "@/lib/analysisUtils"

import { EMPTY_DIAGNOSTICS } from "@/features/diagnostics/utils/diagnosticUtils"

import type { Diagnostic } from "@/types/diagnostic"

export function useDiagnosticMarkers() {
    useEffect(() => {
        const appliedDiagnostics = new WeakMap<monaco.editor.ITextModel, readonly Diagnostic[]>()

        const modelListeners = new Map<monaco.editor.ITextModel, monaco.IDisposable[]>()

        function synchronizeModel(model: monaco.editor.ITextModel) {
            if (model.isDisposed() || !isWorkspaceModel(model)) {
                return
            }

            const documentId = getModelDocumentId(model)

            const source = useDocumentStore
                .getState()
                .documents.find((document) => document.id === documentId)

            const analysis = documentId
                ? useAnalysisStore.getState().reports[documentId]
                : undefined

            const report = getCurrentReport(analysis?.diagnostics, source)

            const diagnostics =
                source && report && model.getValue() === source.content
                    ? report.diagnostics
                    : EMPTY_DIAGNOSTICS

            if (appliedDiagnostics.get(model) === diagnostics) {
                return
            }

            if (diagnostics.length === 0) {
                clearDiagnosticMarkers(model)
            } else {
                applyDiagnosticMarkers(model, diagnostics)
            }

            appliedDiagnostics.set(model, diagnostics)
        }

        function unregisterModel(model: monaco.editor.ITextModel) {
            const listeners = modelListeners.get(model)

            modelListeners.delete(model)
            appliedDiagnostics.delete(model)

            listeners?.forEach((listener) => listener.dispose())
        }

        function registerModel(model: monaco.editor.ITextModel) {
            if (model.isDisposed() || !isWorkspaceModel(model) || modelListeners.has(model)) {
                return
            }

            const contentListener = model.onDidChangeContent(() => {
                synchronizeModel(model)
            })

            const disposalListener = model.onWillDispose(() => {
                unregisterModel(model)
            })

            modelListeners.set(model, [contentListener, disposalListener])

            synchronizeModel(model)
        }

        for (const model of monaco.editor.getModels()) {
            registerModel(model)
        }

        const creationListener = monaco.editor.onDidCreateModel(registerModel)

        const unsubscribeDocuments = useDocumentStore.subscribe((state, previousState) => {
            if (state.documents === previousState.documents) {
                return
            }

            const previousDocuments = new Map(
                previousState.documents.map((document) => [document.id, document] as const),
            )

            const currentIds = new Set(state.documents.map((document) => document.id))

            for (const document of state.documents) {
                const previous = previousDocuments.get(document.id)

                if (previous && previous.content === document.content) {
                    continue
                }

                const model = getDocumentModel(document)

                if (model) {
                    synchronizeModel(model)
                }
            }

            for (const previous of previousState.documents) {
                if (currentIds.has(previous.id)) {
                    continue
                }

                const model = getDocumentModel(previous)

                if (model) {
                    synchronizeModel(model)
                }
            }
        })

        const unsubscribeReports = useAnalysisStore.subscribe((state, previousState) => {
            if (state.reports === previousState.reports) {
                return
            }

            const documents = useDocumentStore.getState().documents

            for (const document of documents) {
                const currentReport = state.reports[document.id]?.diagnostics

                const previousReport = previousState.reports[document.id]?.diagnostics

                if (currentReport === previousReport) {
                    continue
                }

                const model = getDocumentModel(document)

                if (model) {
                    synchronizeModel(model)
                }
            }
        })

        return () => {
            creationListener.dispose()

            unsubscribeDocuments()
            unsubscribeReports()

            for (const model of modelListeners.keys()) {
                unregisterModel(model)
                clearDiagnosticMarkers(model)
            }
        }
    }, [])
}
