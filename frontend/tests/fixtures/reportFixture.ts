import type { CoverageReport } from "@/types/coverage"
import type { ExecutionReport } from "@/types/execution"
import type { GeneratedTestCase, GenerationReport } from "@/types/generation"
import { createDocumentFixture } from "./documentFixture"

// Gli identificativi dei casi sono locali al test, non alla generazione.
export function createCaseFixture(caseId = "case-1"): GeneratedTestCase {
    return { caseId, caseName: caseId, inputs: [], objectiveIds: [] }
}

export function createGenerationFixture(
    overrides: Partial<GenerationReport> = {},
): GenerationReport {
    const document = createDocumentFixture()
    return {
        documentId: document.id,
        sourceContent: document.content,
        generationId: "generation-1",
        configuration: { strategy: "COMBINED", maxCasesPerTest: 100 },
        tests: [
            {
                testId: "test-1",
                testName: "First",
                objectives: [],
                cases: [createCaseFixture(), createCaseFixture("case-2")],
                warnings: [],
            },
            {
                testId: "test-2",
                testName: "Second",
                objectives: [],
                cases: [createCaseFixture()],
                warnings: [],
            },
        ],
        ...overrides,
    }
}

export function createExecutionFixture(
    generation: GenerationReport = createGenerationFixture(),
    overrides: Partial<ExecutionReport> = {},
): ExecutionReport {
    return {
        documentId: generation.documentId,
        sourceContent: generation.sourceContent,
        generationId: generation.generationId,
        executionId: "execution-1",
        durationMs: 0,
        requestedCases: generation.tests.flatMap((test) =>
            test.cases.map((testCase) => ({ testId: test.testId, caseId: testCase.caseId })),
        ),
        results: [],
        ...overrides,
    }
}

export function createCoverageFixture(
    execution: ExecutionReport = createExecutionFixture(),
    overrides: Partial<CoverageReport> = {},
): CoverageReport {
    return {
        documentId: execution.documentId,
        sourceContent: execution.sourceContent,
        generationId: execution.generationId,
        executionId: execution.executionId,
        tests: [],
        ...overrides,
    }
}
