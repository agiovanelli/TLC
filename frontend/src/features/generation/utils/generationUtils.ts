import type {
    GeneratedTestCase,
    GenerationObjectiveKind,
    GenerationObjectiveStatus,
    GenerationReport,
    GenerationStrategy,
    TestGenerationResult,
} from "@/types/generation"

export const GENERATION_STRATEGY_LABELS: Record<GenerationStrategy, string> = {
    BOUNDARY: "Boundary Values",
    BRANCH: "Branch Coverage",
    DEF_USE: "Def-Use Coverage",
    COMBINED: "Combined",
}

export const GENERATION_STRATEGY_DESCRIPTIONS: Record<GenerationStrategy, string> = {
    BOUNDARY: "Target input domain boundaries and nearby values.",

    BRANCH: "Target alternative control flow branches.",

    DEF_USE: "Target definition-use relationships.",

    COMBINED: "Combine multiple generation objectives.",
}

export const GENERATION_OBJECTIVE_LABELS: Record<GenerationObjectiveKind, string> = {
    BOUNDARY: "Boundary value",
    BRANCH: "Branch",
    DEF_USE: "Def-Use relation",
}

export const EMPTY_EXCLUDED_CASE_KEYS: readonly string[] = []

// La chiave composta identifica un caso anche quando i suoi ID sono locali al test.
export function getGeneratedCaseKey(testId: string, caseId: string): string {
    return JSON.stringify([testId, caseId])
}

export function formatCaseInputs(testCase: GeneratedTestCase): string {
    if (testCase.inputs.length === 0) {
        return "No inputs"
    }

    return testCase.inputs.map((input) => `${input.name} = ${input.value}`).join(", ")
}

// Tutti i casi sono selezionati per impostazione predefinita, salvo quelli esclusi.
export function getSelectedGeneratedCases(
    report: GenerationReport,

    excludedCaseKeys: readonly string[],
) {
    const excluded = new Set(excludedCaseKeys)

    return report.tests.flatMap((test) =>
        test.cases
            .filter((testCase) => !excluded.has(getGeneratedCaseKey(test.testId, testCase.caseId)))
            .map((testCase) => ({
                testId: test.testId,

                testCase,
            })),
    )
}

export function getGeneratedCaseCount(report: GenerationReport): number {
    return report.tests.reduce((count, test) => count + test.cases.length, 0)
}

export function getTestCaseKeys(result: TestGenerationResult): string[] {
    return result.cases.map((testCase) => getGeneratedCaseKey(result.testId, testCase.caseId))
}

export function getCaseSelectionState(
    caseKeys: readonly string[],
    excludedCaseKeys: ReadonlySet<string>,
) {
    const totalCount = caseKeys.length

    const selectedCount = caseKeys.filter((key) => !excludedCaseKeys.has(key)).length

    return {
        totalCount,
        selectedCount,

        checked: totalCount > 0 && selectedCount === totalCount,

        indeterminate: selectedCount > 0 && selectedCount < totalCount,
    }
}

export const GENERATION_OBJECTIVE_STATUS_LABELS: Record<GenerationObjectiveStatus, string> = {
    TARGETED: "Targeted",
    UNRESOLVED: "Unresolved",
    LIMIT_REACHED: "Limit reached",
}

export function getGenerationObjectiveSummary(result: TestGenerationResult) {
    const caseCounts = new Map<string, number>()

    for (const testCase of result.cases) {
        for (const id of new Set(testCase.objectiveIds)) {
            caseCounts.set(id, (caseCounts.get(id) ?? 0) + 1)
        }
    }

    const counts: Record<GenerationObjectiveStatus, number> = {
        TARGETED: 0,
        UNRESOLVED: 0,
        LIMIT_REACHED: 0,
    }

    const rows = result.objectives.map((objective) => {
        counts[objective.status] += 1

        return { objective, caseCount: caseCounts.get(objective.id) ?? 0 }
    })

    return { counts, rows }
}
