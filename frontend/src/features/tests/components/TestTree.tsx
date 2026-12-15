// Rappresenta la gerarchia di documenti, test e casi mantenendo separate selezione ed esito.
import { ChevronDown, ChevronRight, FileCode, FlaskConical, FileText } from "lucide-react"

import { SelectionCheckbox } from "@/components/common/SelectionCheckbox"
import { ExecutionStatus } from "@/components/common/ExecutionStatus"

import { cn } from "@/lib/utils"

import {
    formatCaseInputs,
    getGeneratedCaseKey,
    getTestCaseKeys,
    getCaseSelectionState,
} from "@/features/generation/utils/generationUtils"

import {
    getTestSelectionKey,
    getCaseSelectionKey,
    type TestDocumentGroup,
} from "../utils/testUtils"

import {
    getAggregateExecutionStatus,
    getCaseExecutionResult,
    getCaseExecutionStatus,
    formatExecutionStatistics,
} from "@/features/results/utils/resultUtils"

interface TestTreeProps {
    groups: readonly TestDocumentGroup[]

    collapsedDocumentIds: ReadonlySet<string>
    expandedTestKeys: ReadonlySet<string>

    excludedCasesByDocument: ReadonlyMap<string, ReadonlySet<string>>

    selectedTestKey: string | null
    selectedCaseKey: string | null

    forceExpanded?: boolean

    onToggleDocument: (documentId: string) => void

    onToggleTest: (documentId: string, testId: string) => void

    onTestSelect: (documentId: string, testId: string) => void

    onCaseSelect: (documentId: string, testId: string, caseId: string) => void

    onCasesCheckedChange: (
        documentId: string,
        generationId: string,
        caseKeys: readonly string[],
        checked: boolean,
    ) => void
}

const EMPTY_EXCLUDED_CASES: ReadonlySet<string> = new Set()

export function TestTree({
    groups,
    collapsedDocumentIds,
    expandedTestKeys,
    excludedCasesByDocument,
    selectedTestKey,
    selectedCaseKey,
    forceExpanded = false,
    onToggleDocument,
    onToggleTest,
    onTestSelect,
    onCaseSelect,
    onCasesCheckedChange,
}: TestTreeProps) {
    return (
        <div className="min-w-0 space-y-0.5">
            {groups.map((group) => {
                const isDocumentExpanded =
                    forceExpanded || !collapsedDocumentIds.has(group.documentId)

                const DocumentChevron = isDocumentExpanded ? ChevronDown : ChevronRight

                const generationId = group.generationReport?.generationId

                const excludedCases =
                    excludedCasesByDocument.get(group.documentId) ?? EMPTY_EXCLUDED_CASES

                return (
                    <div key={group.documentId} className="min-w-0">
                        <button
                            type="button"
                            aria-expanded={isDocumentExpanded}
                            disabled={forceExpanded}
                            onClick={() => onToggleDocument(group.documentId)}
                            className="flex w-full min-w-0 items-center gap-1.5 px-2 py-1.5 text-left hover:bg-muted/50"
                        >
                            <DocumentChevron className="size-3.5 shrink-0 text-muted-foreground" />

                            <FileCode className="size-3.5 shrink-0 text-primary" />

                            <span
                                title={group.documentName}
                                className="min-w-0 flex-1 truncate text-xs font-medium"
                            >
                                {group.documentName}
                            </span>

                            <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                                {group.tests.length}
                            </span>
                        </button>

                        {isDocumentExpanded &&
                            group.tests.map((entry) => {
                                const {
                                    definition: test,
                                    generation,
                                    visibleCases,
                                    executionStatistics,
                                } = entry

                                const aggregateStatus =
                                    getAggregateExecutionStatus(executionStatistics)

                                const testKey = getTestSelectionKey(group.documentId, test.testId)

                                const isTestSelected = selectedTestKey === testKey

                                const caseKeys = generation ? getTestCaseKeys(generation) : []

                                const selectionState = getCaseSelectionState(
                                    caseKeys,
                                    excludedCases,
                                )

                                const hasCases = caseKeys.length > 0

                                const isTestExpanded =
                                    hasCases && (forceExpanded || expandedTestKeys.has(testKey))

                                const TestChevron = isTestExpanded ? ChevronDown : ChevronRight

                                return (
                                    <div key={testKey}>
                                        <div
                                            className={cn(
                                                "flex min-w-0 items-center gap-1.5 py-1.5 pr-2 pl-5",
                                                isTestSelected
                                                    ? "bg-selection text-selection-foreground"
                                                    : "hover:bg-muted/50",
                                            )}
                                        >
                                            <button
                                                type="button"
                                                aria-label={
                                                    isTestExpanded
                                                        ? "Collapse test cases"
                                                        : "Expand test cases"
                                                }
                                                aria-expanded={isTestExpanded}
                                                disabled={!hasCases || forceExpanded}
                                                onClick={() =>
                                                    onToggleTest(group.documentId, test.testId)
                                                }
                                                className="flex size-4 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted disabled:opacity-30"
                                            >
                                                <TestChevron className="size-3.5" />
                                            </button>

                                            {generationId && hasCases && (
                                                <SelectionCheckbox
                                                    label={`Select all cases for ${test.testName}`}
                                                    checked={selectionState.checked}
                                                    indeterminate={selectionState.indeterminate}
                                                    onChange={(checked) =>
                                                        onCasesCheckedChange(
                                                            group.documentId,
                                                            generationId,
                                                            caseKeys,
                                                            checked,
                                                        )
                                                    }
                                                />
                                            )}

                                            <button
                                                type="button"
                                                aria-pressed={isTestSelected}
                                                onClick={() =>
                                                    onTestSelect(group.documentId, test.testId)
                                                }
                                                className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                                            >
                                                <FlaskConical className="size-3.5 shrink-0 text-primary" />

                                                <div className="min-w-0 flex-1">
                                                    <p
                                                        title={test.testName}
                                                        className="truncate text-xs"
                                                    >
                                                        {test.testName}
                                                    </p>

                                                    <p
                                                        title={
                                                            generation
                                                                ? formatExecutionStatistics(
                                                                      executionStatistics,
                                                                  )
                                                                : undefined
                                                        }
                                                        className="truncate text-[10px] text-muted-foreground"
                                                    >
                                                        {generation
                                                            ? group.executionReport
                                                                ? formatExecutionStatistics(
                                                                      executionStatistics,
                                                                  )
                                                                : `${generation.cases.length} cases`
                                                            : `${test.inputs.length} inputs · ${test.assertionCount} assertions`}
                                                    </p>
                                                </div>

                                                {hasCases && (
                                                    <ExecutionStatus
                                                        status={aggregateStatus}
                                                        iconOnly
                                                    />
                                                )}
                                            </button>
                                        </div>

                                        {isTestExpanded &&
                                            generationId &&
                                            visibleCases.map((testCase) => {
                                                const caseKey = getGeneratedCaseKey(
                                                    test.testId,
                                                    testCase.caseId,
                                                )

                                                const inspectionKey = getCaseSelectionKey(
                                                    group.documentId,
                                                    generationId,
                                                    test.testId,
                                                    testCase.caseId,
                                                )

                                                const isSelected = selectedCaseKey === inspectionKey

                                                const isChecked = !excludedCases.has(caseKey)

                                                const inputSummary = formatCaseInputs(testCase)

                                                const executionResult = getCaseExecutionResult(
                                                    group.executionResults,
                                                    test.testId,
                                                    testCase.caseId,
                                                )

                                                const executionStatus = getCaseExecutionStatus(
                                                    executionResult,
                                                    group.requestedCaseKeys,
                                                    test.testId,
                                                    testCase.caseId,
                                                )

                                                return (
                                                    <div
                                                        key={inspectionKey}
                                                        className={cn(
                                                            "flex min-w-0 items-center gap-2 py-1.5 pr-2 pl-12",
                                                            isSelected
                                                                ? "bg-selection text-selection-foreground"
                                                                : "hover:bg-muted/50",
                                                        )}
                                                    >
                                                        <SelectionCheckbox
                                                            label={`Select ${testCase.caseName} for execution`}
                                                            checked={isChecked}
                                                            onChange={(checked) =>
                                                                onCasesCheckedChange(
                                                                    group.documentId,
                                                                    generationId,
                                                                    [caseKey],
                                                                    checked,
                                                                )
                                                            }
                                                        />

                                                        <button
                                                            type="button"
                                                            aria-pressed={isSelected}
                                                            onClick={() =>
                                                                onCaseSelect(
                                                                    group.documentId,
                                                                    test.testId,
                                                                    testCase.caseId,
                                                                )
                                                            }
                                                            className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                                                        >
                                                            <FileText className="size-3.5 shrink-0 text-muted-foreground" />

                                                            <div className="min-w-0 flex-1">
                                                                <p
                                                                    title={testCase.caseName}
                                                                    className="truncate text-xs"
                                                                >
                                                                    {testCase.caseName}
                                                                </p>

                                                                <p
                                                                    title={inputSummary}
                                                                    className="truncate font-mono text-[10px] text-muted-foreground"
                                                                >
                                                                    {inputSummary}
                                                                </p>
                                                            </div>

                                                            <ExecutionStatus
                                                                status={executionStatus}
                                                                iconOnly
                                                            />
                                                        </button>
                                                    </div>
                                                )
                                            })}
                                    </div>
                                )
                            })}
                    </div>
                )
            })}
        </div>
    )
}
