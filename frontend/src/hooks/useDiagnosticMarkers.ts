import { useEffect } from "react"

import { monaco } from "@/features/editor/monaco/monacoSetup"

import { getDocumentModel, isWorkspaceModel } from "@/features/editor/monaco/monacoUtils"

import { useDocumentStore } from "@/stores/documentStore"
import { useDiagnosticStore } from "@/stores/diagnosticStore"

import { applyDiagnosticMarkers, clearDiagnosticMarkers } from "@/services/diagnosticService"

import { getCurrentDiagnostics } from "@/features/diagnostics/utils/diagnosticUtils"

export function useDiagnosticMarkers() {
    const documents = useDocumentStore((state) => state.documents)

    const reports = useDiagnosticStore((state) => state.reports)

    useEffect(() => {
        function synchronizeModel(model: monaco.editor.ITextModel) {
            if (!isWorkspaceModel(model)) {
                return
            }

            const source = documents.find((document) => getDocumentModel(document) === model)

            if (!source) {
                clearDiagnosticMarkers(model)

                return
            }

            const report = reports[source.id]

            const diagnostics = getCurrentDiagnostics(report, source.content)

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
