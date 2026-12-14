import type {
    Diagnostic,
    DiagnosticPhase,
    DiagnosticFilter,
    DiagnosticCategory,
    DiagnosticCategoryFilter,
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

// The quality codes are defined in Semantica.md, section 2.3.
const QUALITY_WARNING_CODES = new Set([
    "W001",
    "W002",
    "W003",
    "W004",
    "W005",
    "W006",
    "W007",
    "W008",
])

export const CATEGORY_LABELS: Record<DiagnosticCategory, string> = {
    ...PHASE_LABELS,
    "test-quality": "Test Quality",
}

export const DIAGNOSTIC_CATEGORY_ORDER: DiagnosticCategory[] = [
    "lexical",
    "syntactic",
    "semantic",
    "control-flow",
    "data-flow",
    "test-analysis",
    "test-quality",
]

export function getDiagnosticCategory(diagnostic: Diagnostic): DiagnosticCategory {
    if (diagnostic.severity === "warning" && QUALITY_WARNING_CODES.has(diagnostic.code)) {
        return "test-quality"
    }

    return diagnostic.phase
}

export function getQualityWarningCount(diagnostics: Diagnostic[]): number {
    return diagnostics.filter((diagnostic) => getDiagnosticCategory(diagnostic) === "test-quality")
        .length
}

export function getDiagnosticCounts(diagnostics: Diagnostic[]) {
    return {
        all: diagnostics.length,

        error: diagnostics.filter((diagnostic) => diagnostic.severity === "error").length,

        warning: diagnostics.filter((diagnostic) => diagnostic.severity === "warning").length,

        info: diagnostics.filter((diagnostic) => diagnostic.severity === "info").length,
    }
}

export function filterDiagnostics(
    diagnostics: Diagnostic[],

    severity: DiagnosticFilter,

    query: string,

    category: DiagnosticCategoryFilter = "all",
): Diagnostic[] {
    const normalizedQuery = query.trim().toLowerCase()

    return diagnostics.filter((diagnostic) => {
        const matchesSeverity = severity === "all" || diagnostic.severity === severity

        const diagnosticCategory = getDiagnosticCategory(diagnostic)
        const matchesCategory = category === "all" || diagnosticCategory === category

        const searchableText = [
            diagnostic.code,

            diagnostic.message,

            diagnostic.severity,

            PHASE_LABELS[diagnostic.phase],

            CATEGORY_LABELS[diagnosticCategory],

            diagnostic.range?.start.line ?? "",

            diagnostic.range?.start.column ?? "",
        ]
            .join(" ")
            .toLowerCase()

        return matchesSeverity && matchesCategory && searchableText.includes(normalizedQuery)
    })
}

export function sortDiagnostics(diagnostics: Diagnostic[]): Diagnostic[] {
    const priority = {
        error: 0,

        warning: 1,

        info: 2,
    }

    return [...diagnostics].sort((a, b) => {
        const severityDifference = priority[a.severity] - priority[b.severity]

        if (severityDifference !== 0) {
            return severityDifference
        }

        const lineDifference = (a.range?.start.line ?? Infinity) - (b.range?.start.line ?? Infinity)

        if (!Number.isNaN(lineDifference) && lineDifference !== 0) {
            return lineDifference
        }

        return (a.range?.start.column ?? 0) - (b.range?.start.column ?? 0)
    })
}
