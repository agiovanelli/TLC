import { describe, expect, it } from "vitest"

import {
    getCurrentReport,
    isExecutionCompatible,
    isCoverageCompatible,
    isCoverageForExecution,
} from "@/lib/analysisUtils"
import { createDocumentFixture } from "../../fixtures/documentFixture"
import {
    createGenerationFixture,
    createExecutionFixture,
    createCoverageFixture,
} from "../../fixtures/reportFixture"

describe("getCurrentReport", () => {
    it("returns the report for the current source", () => {
        const document = createDocumentFixture()
        const report = { documentId: document.id, sourceContent: document.content }

        expect(getCurrentReport(report, document)).toBe(report)
    })

    it("rejects a report for an outdated source", () => {
        const document = createDocumentFixture()
        const report = { documentId: document.id, sourceContent: "previous source" }

        expect(getCurrentReport(report, document)).toBeUndefined()
    })
})

describe("report compatibility", () => {
    it("rejects missing reports and documents", () => {
        const document = createDocumentFixture()
        const report = { documentId: document.id, sourceContent: document.content }
        expect(getCurrentReport(undefined, document)).toBeUndefined()
        expect(getCurrentReport(report, undefined)).toBeUndefined()
    })

    it("rejects a different document with identical source", () => {
        const document = createDocumentFixture()
        expect(
            getCurrentReport({ documentId: "other", sourceContent: document.content }, document),
        ).toBeUndefined()
    })

    it("accepts a coherent generation, execution and coverage chain", () => {
        const generation = createGenerationFixture()
        const execution = createExecutionFixture(generation)
        const coverage = createCoverageFixture(execution)
        expect(isExecutionCompatible(execution, generation)).toBe(true)
        expect(isCoverageCompatible(coverage, execution)).toBe(true)
        expect(isCoverageForExecution(coverage, execution, generation)).toBe(true)
    })

    it("rejects executions from missing or different generations", () => {
        const generation = createGenerationFixture()
        const execution = createExecutionFixture(generation)
        expect(isExecutionCompatible(execution, undefined)).toBe(false)
        expect(isExecutionCompatible(execution, { ...generation, generationId: "new" })).toBe(false)
        expect(isExecutionCompatible(execution, { ...generation, sourceContent: "changed" })).toBe(
            false,
        )
    })

    it("rejects coverage from another execution or generation", () => {
        const execution = createExecutionFixture()
        const coverage = createCoverageFixture(execution)
        expect(isCoverageCompatible({ ...coverage, executionId: "other" }, execution)).toBe(false)
        expect(isCoverageCompatible({ ...coverage, generationId: "other" }, execution)).toBe(false)
        expect(isCoverageCompatible({ ...coverage, documentId: "other" }, execution)).toBe(false)
    })

    it("rejects a coherent execution and coverage pair belonging to an old generation", () => {
        const generation = createGenerationFixture()
        const execution = createExecutionFixture(generation)
        const coverage = createCoverageFixture(execution)
        expect(
            isCoverageForExecution(coverage, execution, { ...generation, generationId: "new" }),
        ).toBe(false)
        expect(
            isCoverageForExecution({ ...coverage, executionId: "new" }, execution, generation),
        ).toBe(false)
    })
})
