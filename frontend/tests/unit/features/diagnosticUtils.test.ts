import { describe, expect, it } from "vitest"
import {
    getDiagnosticCategory,
    getQualityWarningCount,
    filterDiagnostics,
    sortDiagnostics,
} from "@/features/diagnostics/utils/diagnosticUtils"
import type { Diagnostic } from "@/types/diagnostic"
const warning: Diagnostic = {
    id: "warning",
    code: "W001",
    phase: "semantic",
    severity: "warning",
    message: "Unused variable",
}
const error: Diagnostic = { ...warning, id: "error", severity: "error" }
describe("diagnosticUtils", () => {
    it("classifies quality warnings by code and severity independently of phase", () => {
        expect(getDiagnosticCategory(warning)).toBe("test-quality")
        expect(getDiagnosticCategory({ ...warning, phase: "data-flow" })).toBe("test-quality")
        expect(getDiagnosticCategory(error)).toBe("semantic")
        expect(getQualityWarningCount([warning, error, { ...warning, code: "W999" }])).toBe(1)
    })
    it("combines search, severity and category filters", () => {
        expect(filterDiagnostics([warning, error], "warning", " UNUSED ", "test-quality")).toEqual([
            warning,
        ])
        expect(filterDiagnostics([warning, error], "error", "unused", "test-quality")).toEqual([])
    })
    it("sorts errors before warnings without mutating the input", () => {
        const items = [warning, error]
        expect(sortDiagnostics(items)).toEqual([error, warning])
        expect(items).toEqual([warning, error])
    })
})
