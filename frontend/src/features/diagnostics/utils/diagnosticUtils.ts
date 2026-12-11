import type {
    Diagnostic,
    DiagnosticPhase,
    DiagnosticFilter,
    DiagnosticReport,
} from "@/types/diagnostic"


export const EMPTY_DIAGNOSTICS: Diagnostic[] = []


export const PHASE_LABELS: Record<DiagnosticPhase, string> = {

    lexical: "Lexical",

    syntactic: "Syntax",

    semantic: "Semantic",

    "control-flow": "Control Flow",

    "data-flow": "Data Flow",

    "test-analysis": "Test Analysis",
}


export function getDiagnosticCounts(
    diagnostics: Diagnostic[]
) {

    return {

        all: diagnostics.length,

        error: diagnostics.filter(
            (diagnostic) =>
                diagnostic.severity === "error"
        ).length,

        warning: diagnostics.filter(
            (diagnostic) =>
                diagnostic.severity === "warning"
        ).length,

        info: diagnostics.filter(
            (diagnostic) =>
                diagnostic.severity === "info"
        ).length,
    }
}


export function filterDiagnostics(

    diagnostics: Diagnostic[],

    severity: DiagnosticFilter,

    query: string

): Diagnostic[] {

    const normalizedQuery =
        query.trim().toLowerCase()

    return diagnostics.filter((diagnostic) => {

        const matchesSeverity =

            severity === "all" ||

            diagnostic.severity === severity

        const searchableText = [

            diagnostic.code,

            diagnostic.message,

            diagnostic.severity,

            PHASE_LABELS[diagnostic.phase],

            diagnostic.range?.start.line ?? "",

            diagnostic.range?.start.column ?? "",

        ].join(" ").toLowerCase()

        return (

            matchesSeverity &&

            searchableText.includes(normalizedQuery)
        )
    })
}


export function sortDiagnostics(
    diagnostics: Diagnostic[]
): Diagnostic[] {

    const priority = {

        error: 0,

        warning: 1,

        info: 2,
    }

    return [...diagnostics].sort((a, b) => {

        const severityDifference =

            priority[a.severity] -
            priority[b.severity]

        if (severityDifference !== 0) {

            return severityDifference
        }

        const lineDifference =

            (a.range?.start.line ?? Infinity) -
            (b.range?.start.line ?? Infinity)

        if (
            !Number.isNaN(lineDifference) &&
            lineDifference !== 0
        ) {

            return lineDifference
        }

        return (

            (a.range?.start.column ?? 0) -
            (b.range?.start.column ?? 0)
        )
    })
}


export function getCurrentDiagnostics(

    report: DiagnosticReport | undefined,

    content: string

): Diagnostic[] {

    if (
        !report ||
        report.sourceContent !== content
    ) {

        return EMPTY_DIAGNOSTICS
    }

    return report.diagnostics
}