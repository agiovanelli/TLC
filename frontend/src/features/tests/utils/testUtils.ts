import { getCurrentReport, isExecutionCompatible } from "@/lib/analysisUtils"

import { formatCaseInputs } from "@/features/generation/utils/generationUtils"

import type { SourceDocument } from "@/types/document"
import type { AnalysisReports } from "@/types/analysis"

import type { TestDefinition, IntegerInputDomain } from "@/types/test"

import type { GeneratedTestCase, GenerationReport, TestGenerationResult } from "@/types/generation"

import {
    createExecutionResultIndex,
    createRequestedCaseIndex,
    getTestExecutionRows,
    getExecutionStatistics,
    type ExecutionStatistics,
} from "@/features/results/utils/resultUtils"

import type { ExecutionReport, CaseExecutionResult } from "@/types/execution"

export interface TestTreeEntry {
    definition: TestDefinition

    generation?: TestGenerationResult

    visibleCases: readonly GeneratedTestCase[]

    executionStatistics: ExecutionStatistics
}

export interface TestDocumentGroup {
    documentId: string

    documentName: string

    generationReport?: GenerationReport

    executionReport?: ExecutionReport

    executionResults: ReadonlyMap<string, CaseExecutionResult>

    requestedCaseKeys?: ReadonlySet<string>

    tests: TestTreeEntry[]
}

export function getTestSelectionKey(documentId: string, testId: string): string {
    return JSON.stringify([documentId, testId])
}

// La selezione del caso è legata anche al documento e alla generazione.
export function getCaseSelectionKey(
    documentId: string,
    generationId: string,
    testId: string,
    caseId: string,
): string {
    return JSON.stringify([documentId, generationId, testId, caseId])
}

export function formatInputDomain(domain: IntegerInputDomain): string {
    return `[${domain.minimum}, ${domain.maximum}]`
}

export function getTestDocumentGroups(
    documents: readonly SourceDocument[],
    reports: AnalysisReports,
): TestDocumentGroup[] {
    const groups: TestDocumentGroup[] = []

    for (const document of documents) {
        const analysis = reports[document.id]

        const report = getCurrentReport(analysis?.tests, document)

        if (!report || report.tests.length === 0) {
            continue
        }

        const generationReport = getCurrentReport(analysis?.generation, document)

        const currentExecutionReport = getCurrentReport(analysis?.execution, document)

        // Associa al test solo i risultati compatibili con la generazione corrente.
        const executionReport =
            generationReport &&
            currentExecutionReport &&
            isExecutionCompatible(currentExecutionReport, generationReport)
                ? currentExecutionReport
                : undefined

        const executionResults = createExecutionResultIndex(generationReport, executionReport)

        const requestedCaseKeys = createRequestedCaseIndex(executionReport)

        const generationByTestId = new Map(
            generationReport?.tests.map((result) => [result.testId, result] as const),
        )

        const tests = report.tests.map((definition) => {
            const generation = generationByTestId.get(definition.testId)

            const cases = generation?.cases ?? []

            const executionRows = getTestExecutionRows(
                definition.testId,
                definition.testName,
                cases,
                executionResults,
                requestedCaseKeys,
            )

            return {
                definition,
                generation,
                visibleCases: cases,

                executionStatistics: getExecutionStatistics(executionRows),
            }
        })

        groups.push({
            documentId: document.id,

            documentName: document.name,

            generationReport,

            executionReport,

            executionResults,

            requestedCaseKeys,

            tests,
        })
    }

    return groups
}

export function filterTestDocumentGroups(
    groups: TestDocumentGroup[],
    query: string,
): TestDocumentGroup[] {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
        return groups
    }

    const matches = (value: string) => value.toLowerCase().includes(normalizedQuery)

    const filteredGroups: TestDocumentGroup[] = []

    for (const group of groups) {
        if (matches(group.documentName)) {
            filteredGroups.push(group)
            continue
        }

        const tests: TestTreeEntry[] = []

        for (const entry of group.tests) {
            const { definition, generation } = entry

            const testMatches = [
                definition.testId,
                definition.testName,

                ...definition.inputs.flatMap((input) => [
                    input.name,
                    input.type,
                    formatInputDomain(input.domain),
                ]),
            ].some(matches)

            if (testMatches) {
                tests.push(entry)
                continue
            }

            const objectivesById = new Map(
                generation?.objectives.map((objective) => [objective.id, objective] as const),
            )

            const visibleCases = entry.visibleCases.filter((testCase) => {
                const objectives = testCase.objectiveIds.flatMap((id) => {
                    const objective = objectivesById.get(id)

                    return objective
                        ? [objective.kind, objective.description, objective.targetId ?? ""]
                        : [id]
                })

                return [
                    testCase.caseId,
                    testCase.caseName,
                    formatCaseInputs(testCase),
                    ...objectives,
                ].some(matches)
            })

            if (visibleCases.length > 0) {
                tests.push({
                    ...entry,
                    visibleCases,
                })
            }
        }

        if (tests.length > 0) {
            filteredGroups.push({
                ...group,
                tests,
            })
        }
    }

    return filteredGroups
}

export function getTestCount(groups: readonly TestDocumentGroup[]): number {
    return groups.reduce((count, group) => count + group.tests.length, 0)
}

export function getCaseCount(groups: readonly TestDocumentGroup[]): number {
    return groups.reduce(
        (count, group) =>
            count + group.tests.reduce((total, entry) => total + entry.visibleCases.length, 0),
        0,
    )
}
