import { describe, expect, it } from "vitest"
import {
    areStaticReportsConsistent,
    isAnalysisSuccessful,
    isGenerationCompatible,
    validateExecutionCaseReferences,
} from "@/features/compiler/utils/compilerReportUtils"
import {
    createAnalyzeFixture,
    createRunRequestFixture,
    createRunResponseFixture,
} from "../../fixtures/compilerFixture"
import { createGenerationFixture } from "../../fixtures/reportFixture"
describe("compilerReportUtils", () => {
    it("checks consistency across static reports", () => {
        const { reports } = createAnalyzeFixture()
        expect(areStaticReportsConsistent(reports)).toBe(true)
        reports.tokens!.documentId = "other"
        expect(areStaticReportsConsistent(reports)).toBe(false)
    })
    it("requires successful analysis without error diagnostics", () => {
        const { reports } = createAnalyzeFixture()
        expect(isAnalysisSuccessful("SUCCESS", reports)).toBe(true)
        expect(isAnalysisSuccessful("INVALID_SOURCE", reports)).toBe(false)
        expect(isAnalysisSuccessful("SUCCESS", undefined)).toBe(false)
        reports.diagnostics.diagnostics.push({
            id: "error",
            code: "E001",
            severity: "error",
            phase: "semantic",
            message: "Invalid source",
        })
        expect(isAnalysisSuccessful("SUCCESS", reports)).toBe(false)
    })
    it("rejects generations with unknown tests or stale source", () => {
        const generation = createGenerationFixture()
        const { reports } = createAnalyzeFixture()
        expect(isGenerationCompatible(generation, reports)).toBe(true)
        generation.tests[0].testId = "unknown"
        expect(isGenerationCompatible(generation, reports)).toBe(false)
        expect(isGenerationCompatible(generation, undefined)).toBe(false)
    })
    it("rejects empty, unknown and duplicate requested cases", () => {
        const generation = createGenerationFixture()
        const request = createRunRequestFixture(generation)
        const { execution } = createRunResponseFixture(request, generation)
        expect(validateExecutionCaseReferences(generation, request.cases, execution)).toBe(true)
        expect(validateExecutionCaseReferences(generation, [], execution)).toBe(false)
        expect(
            validateExecutionCaseReferences(
                generation,
                [{ testId: "test-1", caseId: "unknown" }],
                execution,
            ),
        ).toBe(false)
        expect(
            validateExecutionCaseReferences(
                generation,
                [...request.cases, ...request.cases],
                execution,
            ),
        ).toBe(false)
    })
})
