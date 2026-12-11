import { monaco } from
    "@/features/editor/monaco/monacoSetup"

import {
    PHASE_LABELS,
} from "@/features/diagnostics/utils/diagnosticUtils"

import type {
    Diagnostic,
    DiagnosticSeverity,
} from "@/types/diagnostic"


const MARKER_OWNER = "compiler-diagnostics"


function getMarkerSeverity(
    severity: DiagnosticSeverity
) {

    switch (severity) {

        case "error":

            return monaco.MarkerSeverity.Error

        case "warning":

            return monaco.MarkerSeverity.Warning

        case "info":

            return monaco.MarkerSeverity.Info
    }
}


export function applyDiagnosticMarkers(

    model: monaco.editor.ITextModel,

    diagnostics: Diagnostic[]

) {

    if (model.isDisposed()) {

        return
    }

    const markers: monaco.editor.IMarkerData[] = []

    for (const diagnostic of diagnostics) {

        if (!diagnostic.range) {

            continue
        }

        const range = model.validateRange({

            startLineNumber:
                diagnostic.range.start.line,

            startColumn:
                diagnostic.range.start.column,

            endLineNumber:
                diagnostic.range.end.line,

            endColumn:
                diagnostic.range.end.column,
        })

        markers.push({

            severity: getMarkerSeverity(
                diagnostic.severity
            ),

            message: diagnostic.message,

            code: diagnostic.code,

            source: PHASE_LABELS[diagnostic.phase],

            startLineNumber: range.startLineNumber,

            startColumn: range.startColumn,

            endLineNumber: range.endLineNumber,

            endColumn: range.endColumn,
        })
    }

    monaco.editor.setModelMarkers(

        model,

        MARKER_OWNER,

        markers
    )
}


export function clearDiagnosticMarkers(
    model: monaco.editor.ITextModel
) {

    if (!model.isDisposed()) {

        monaco.editor.setModelMarkers(

            model,

            MARKER_OWNER,

            []
        )
    }
}