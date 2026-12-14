import { useEffect } from "react"

import { monaco } from "@/features/editor/monaco/monacoSetup"

import { getDocumentModel, isWorkspaceModel } from "@/features/editor/monaco/monacoUtils"

import { useDocumentStore } from "@/stores/documentStore"
import { useAnalysisStore } from "@/stores/analysisStore"

import { applyDiagnosticMarkers, clearDiagnosticMarkers } from "@/services/diagnosticService"

import { getCurrentReport } from "@/lib/analysisUtils"

import { EMPTY_DIAGNOSTICS } from "@/features/diagnostics/utils/diagnosticUtils"

export function useDiagnosticMarkers() {
    const documents = useDocumentStore((state) => state.documents)

    const reports = useAnalysisStore((state) => state.reports)

    useEffect(() => {
        function synchronizeModel(model: monaco.editor.ITextModel) {
            if (!isWorkspaceModel(model) || model.isDisposed()) {
                return
            }

            const source = documents.find((document) => getDocumentModel(document) === model)

            if (!source) {
                clearDiagnosticMarkers(model)

                return
            }

            const report = getCurrentReport(reports[source.id]?.diagnostics, source)

            const diagnostics = report?.diagnostics ?? EMPTY_DIAGNOSTICS

            applyDiagnosticMarkers(model, diagnostics)
        }

        for (const model of monaco.editor.getModels()) {
            synchronizeModel(model)
        }

        const listener = monaco.editor.onDidCreateModel(synchronizeModel)

        return () => {
            listener.dispose()
        }
    }, [documents, reports])
}
