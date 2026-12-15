import { describe, expect, it } from "vitest"
import {
    validateAnalyzeResponse,
    validateGenerateResponse,
    validateRunResponse,
} from "@/services/compiler/compilerResponseValidator"
import {
    createAnalyzeFixture,
    createContextFixture,
    createRunRequestFixture,
    createRunResponseFixture,
} from "../../fixtures/compilerFixture"
import {
    createGenerationFixture,
    createCoverageFixture,
    createExecutionFixture,
} from "../../fixtures/reportFixture"
import type { GenerateResponse } from "@/types/compiler"

const analyzeRequest = () => ({ requestId: "request-1", context: createContextFixture() })
function generationScenario() {
    const report = createGenerationFixture()
    report.tests[0].objectives = [
        { id: "objective-1", kind: "BOUNDARY", description: "Lower bound", status: "TARGETED" },
    ]
    report.tests[0].cases[0].objectiveIds = ["objective-1"]
    const request = { ...analyzeRequest(), configuration: { ...report.configuration } }
    const response: GenerateResponse = { requestId: request.requestId, report }
    return { request, response, report }
}
function runScenario() {
    const generation = createGenerationFixture()
    const request = createRunRequestFixture(generation)
    const response = createRunResponseFixture(request, generation)
    return { generation, request, response }
}

describe("validateAnalyzeResponse", () => {
    it("accepts consistent reports and an invalid source with failed phases", () => {
        const response = createAnalyzeFixture()
        expect(validateAnalyzeResponse(analyzeRequest(), response)).toBe(true)
        response.status = "INVALID_SOURCE"
        response.reports.diagnostics.phases = [{ phase: "semantic", status: "FAILED" }]
        expect(validateAnalyzeResponse(analyzeRequest(), response)).toBe(true)
    })
    it("rejects a different request", () => {
        expect(validateAnalyzeResponse(analyzeRequest(), createAnalyzeFixture("other"))).toBe(false)
    })
    it("rejects reports from different sources", () => {
        const response = createAnalyzeFixture()
        response.reports.tokens!.sourceContent = "old"
        expect(validateAnalyzeResponse(analyzeRequest(), response)).toBe(false)
    })
    it("rejects a coherent but outdated analysis", () => {
        const request = analyzeRequest()
        request.context.source.sourceContent = "new"
        expect(validateAnalyzeResponse(request, createAnalyzeFixture())).toBe(false)
    })
    it("rejects duplicated phases", () => {
        const response = createAnalyzeFixture()
        response.reports.diagnostics.phases = [
            { phase: "lexical", status: "COMPLETED" },
            { phase: "lexical", status: "COMPLETED" },
        ]
        expect(validateAnalyzeResponse(analyzeRequest(), response)).toBe(false)
    })
    it("rejects a failed phase in a successful response", () => {
        const response = createAnalyzeFixture()
        response.reports.diagnostics.phases = [{ phase: "semantic", status: "FAILED" }]
        expect(validateAnalyzeResponse(analyzeRequest(), response)).toBe(false)
    })
})
describe("validateGenerateResponse", () => {
    it("accepts targeted and unresolved objectives with consistent evidence", () => {
        const { request, response, report } = generationScenario()
        report.tests[0].objectives.push({
            id: "unresolved",
            kind: "BRANCH",
            description: "Branch",
            status: "UNRESOLVED",
            reason: "Infeasible",
        })
        expect(validateGenerateResponse(request, response)).toBe(true)
    })
    it("rejects a different configuration", () => {
        const { request, response } = generationScenario()
        request.configuration.strategy = "BRANCH"
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
    it("rejects a blank generation identifier", () => {
        const { request, response, report } = generationScenario()
        report.generationId = " "
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
    it("rejects exceeding the case limit", () => {
        const { request, response, report } = generationScenario()
        request.configuration.maxCasesPerTest = 1
        report.configuration.maxCasesPerTest = 1
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
    it("rejects duplicate test identifiers", () => {
        const { request, response, report } = generationScenario()
        report.tests.push(report.tests[0])
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
    it("rejects duplicate case identifiers within a test", () => {
        const { request, response, report } = generationScenario()
        report.tests[0].cases.push(report.tests[0].cases[0])
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
    it("rejects duplicate objective identifiers", () => {
        const { request, response, report } = generationScenario()
        report.tests[0].objectives.push(report.tests[0].objectives[0])
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
    it("rejects unknown or repeated objective references", () => {
        const { request, response, report } = generationScenario()
        for (const ids of [["unknown"], ["objective-1", "objective-1"]]) {
            report.tests[0].cases[0].objectiveIds = ids
            expect(validateGenerateResponse(request, response)).toBe(false)
        }
    })
    it("rejects targeted objectives without cases", () => {
        const { request, response, report } = generationScenario()
        report.tests[0].cases[0].objectiveIds = []
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
    it("rejects unresolved objectives linked to cases or without a reason", () => {
        const { request, response, report } = generationScenario()
        const objective = report.tests[0].objectives[0]
        objective.status = "LIMIT_REACHED"
        objective.reason = "Limit"
        expect(validateGenerateResponse(request, response)).toBe(false)
        report.tests[0].cases[0].objectiveIds = []
        objective.reason = " "
        expect(validateGenerateResponse(request, response)).toBe(false)
    })
})
describe("validateRunResponse", () => {
    it("accepts partial results and optional coverage", () => {
        const { request, response, generation } = runScenario()
        response.execution.results = []
        expect(validateRunResponse(request, response, generation)).toBe(true)
        response.coverage = createCoverageFixture(createExecutionFixture(generation))
        expect(validateRunResponse(request, response, generation)).toBe(true)
    })
    it("rejects a different generation or request", () => {
        const { request, response, generation } = runScenario()
        expect(validateRunResponse(request, { ...response, requestId: "other" }, generation)).toBe(
            false,
        )
        response.execution.generationId = "old"
        expect(validateRunResponse(request, response, generation)).toBe(false)
    })
    it("rejects results for unrequested cases", () => {
        const { request, response, generation } = runScenario()
        response.execution.results[0].testId = "test-2"
        expect(validateRunResponse(request, response, generation)).toBe(false)
    })
    it("rejects duplicated results", () => {
        const { request, response, generation } = runScenario()
        response.execution.results.push(response.execution.results[0])
        expect(validateRunResponse(request, response, generation)).toBe(false)
    })
    it("rejects coverage from another execution", () => {
        const { request, response, generation } = runScenario()
        response.coverage = createCoverageFixture(createExecutionFixture(generation), {
            executionId: "old",
        })
        expect(validateRunResponse(request, response, generation)).toBe(false)
    })
    it("rejects unknown or duplicated coverage test identifiers", () => {
        const { request, response, generation } = runScenario()
        response.coverage = createCoverageFixture(createExecutionFixture(generation), {
            tests: [{ testId: "unknown", testName: "Unknown", metrics: [] }],
        })
        expect(validateRunResponse(request, response, generation)).toBe(false)
        response.coverage.tests = [
            { testId: "test-1", testName: "First", metrics: [] },
            { testId: "test-1", testName: "First", metrics: [] },
        ]
        expect(validateRunResponse(request, response, generation)).toBe(false)
    })
})
