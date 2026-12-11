import { useEffect } from "react"

import { monaco } from
    "@/features/editor/monaco/monacoSetup"

import { useDocumentStore } from "@/stores/documentStore"

import { useDiagnosticStore } from "@/stores/diagnosticStore"

import {
    applyDiagnosticMarkers,
    clearDiagnosticMarkers,
} from "@/services/diagnosticService"

import {
    getCurrentDiagnostics,
} from "@/features/diagnostics/utils/diagnosticUtils"


export function useDiagnosticMarkers() {

    const documents = useDocumentStore(
        (state) => state.documents
    )

    const reports = useDiagnosticStore(
        (state) => state.reports
    )

    useEffect(() => {

        function synchronizeModel(
            model: monaco.editor.ITextModel
        ) {

            if (model.uri.scheme !== "inmemory") {

                return
            }

            if (model.uri.authority !== "workspace") {

                return
            }

            const source = documents.find(
                (document) => {

                    const uri = monaco.Uri.parse(

                        `inmemory://workspace/${document.id}/${encodeURIComponent(document.name)}`
                    )

                    return (

                        model.uri.toString() ===
                        uri.toString()
                    )
                }
            )

            if (!source) {

                clearDiagnosticMarkers(model)

                return
            }

            const report = reports[source.id]

            const diagnostics = getCurrentDiagnostics(

                report,

                source.content
            )

            applyDiagnosticMarkers(

                model,

                diagnostics
            )
        }

        for (const model of monaco.editor.getModels()) {

            synchronizeModel(model)
        }

        const listener = monaco.editor.onDidCreateModel(

            synchronizeModel
        )

        return () => {

            listener.dispose()
        }

    }, [documents, reports])
}