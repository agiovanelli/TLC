import { X, Target, Variable } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import {
    GENERATION_OBJECTIVE_LABELS,
    GENERATION_OBJECTIVE_STATUS_LABELS,
} from "../utils/generationUtils"

import type { GeneratedTestCase, GenerationObjective } from "@/types/generation"

interface GeneratedCaseDetailsProps {
    testCase: GeneratedTestCase

    testName: string

    documentName: string

    objectivesById: ReadonlyMap<string, GenerationObjective>

    isActiveDocument: boolean

    onClose: () => void
}

export function GeneratedCaseDetails({
    testCase,
    testName,
    documentName,
    objectivesById,
    isActiveDocument,
    onClose,
}: GeneratedCaseDetailsProps) {
    return (
        <section className="min-w-0 border-t bg-panel">
            <header className="flex h-9 items-center justify-between border-b px-3">
                <span className="text-xs font-medium">Test case details</span>

                <IconButton icon={X} label="Close test case details" onClick={onClose} />
            </header>

            <div className="space-y-1 border-b p-3">
                <p className="break-all text-sm font-medium text-primary">{testCase.caseName}</p>

                <p title={testName} className="truncate text-xs text-muted-foreground">
                    {testName}
                </p>

                <p title={documentName} className="truncate text-[10px] text-muted-foreground">
                    {documentName}
                </p>

                <p className="break-all font-mono text-[10px] text-muted-foreground">
                    {testCase.caseId}
                </p>
            </div>

            <section className="space-y-2 border-b p-3">
                <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Input values ({testCase.inputs.length})
                </h3>

                {testCase.inputs.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                        This case has no input parameters.
                    </p>
                ) : (
                    testCase.inputs.map((input) => (
                        <div
                            key={input.inputId}

                            className="flex min-w-0 items-center gap-2 rounded-md border bg-workspace p-2"
                        >
                            <Variable className="size-3.5 shrink-0 text-primary" />

                            <span
                                title={input.name}

                                className="min-w-0 flex-1 truncate font-mono text-xs"
                            >
                                {input.name}
                            </span>

                            <span className="shrink-0 font-mono text-xs text-warning">
                                {input.value}
                            </span>
                        </div>
                    ))
                )}
            </section>

            <section className="space-y-2 p-3">
                <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Generation objectives (candidate targets)
                </h3>

                {testCase.objectiveIds.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                        No objectives associated with this case.
                    </p>
                ) : (
                    testCase.objectiveIds.map((id) => {
                        const objective = objectivesById.get(id)

                        if (!objective) {
                            return (
                                <p
                                    key={id}

                                    className="break-all text-xs text-muted-foreground"
                                >
                                    Unknown objective: {id}
                                </p>
                            )
                        }

                        return (
                            <div
                                key={id}

                                className="space-y-2 rounded-md border bg-workspace p-2"
                            >
                                <div className="flex items-center gap-2">
                                    <Target className="size-3.5 shrink-0 text-primary" />

                                    <span className="text-xs font-medium">
                                        {GENERATION_OBJECTIVE_LABELS[objective.kind]}
                                    </span>
                                </div>

                                <p className="break-words text-xs text-muted-foreground">
                                    {objective.description}
                                </p>

                                <p className="text-[11px] text-primary">
                                    {GENERATION_OBJECTIVE_STATUS_LABELS[objective.status]} · Not a
                                    coverage result
                                </p>

                                {objective.targetId && (
                                    <p className="break-all font-mono text-[10px] text-muted-foreground">
                                        Target: {objective.targetId}
                                    </p>
                                )}

                                {objective.range && isActiveDocument && (
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="text-muted-foreground">Position</span>

                                        <SourceLocationButton range={objective.range} />
                                    </div>
                                )}
                            </div>
                        )
                    })
                )}
            </section>
        </section>
    )
}
