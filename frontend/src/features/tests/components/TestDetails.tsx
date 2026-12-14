import { X, GitBranch, Workflow, Variable } from "lucide-react"

import { Button } from "@/components/ui/button"

import { IconButton } from "@/components/common/IconButton"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { SYMBOL_TYPE_COLORS } from "@/features/symbols/utils/symbolUtils"

import { cn } from "@/lib/utils"

import type { TestDefinition } from "@/types/test"

import { formatInputDomain } from "../utils/testUtils"

interface TestDetailsProps {
    test: TestDefinition

    documentName: string

    isActiveDocument: boolean

    hasCFG: boolean

    hasDataFlow: boolean

    onClose: () => void

    onOpenCFG: () => void

    onOpenDataFlow: () => void
}

export function TestDetails({
    test,
    documentName,
    isActiveDocument,
    hasCFG,
    hasDataFlow,
    onClose,
    onOpenCFG,
    onOpenDataFlow,
}: TestDetailsProps) {
    return (
        <section className="min-w-0 border-t bg-panel">
            <header className="flex h-9 items-center justify-between border-b px-3">
                <span className="text-xs font-medium">Test details</span>

                <IconButton icon={X} label="Close test details" onClick={onClose} />
            </header>

            <div className="space-y-1 border-b p-3">
                <p className="break-all text-sm font-medium text-primary">{test.testName}</p>

                <p title={documentName} className="truncate text-[10px] text-muted-foreground">
                    {documentName}
                </p>
            </div>

            <div className="space-y-2 border-b p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Declaration</span>

                    <SourceLocationButton range={isActiveDocument ? test.range : undefined} />
                </div>

                <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Instructions</span>

                    <span className="tabular-nums">{test.instructionCount}</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Assertions</span>

                    <span className="tabular-nums">{test.assertionCount}</span>
                </div>
            </div>

            <section className="space-y-2 border-b p-3">
                <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Input parameters ({test.inputs.length})
                </h3>

                {test.inputs.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                        This test has no input parameters.
                    </p>
                ) : (
                    test.inputs.map((input) => (
                        <div
                            key={input.id}

                            className="min-w-0 space-y-2 rounded-md border bg-workspace p-2"
                        >
                            <div className="flex items-center gap-1.5">
                                <Variable className="size-3.5 shrink-0 text-primary" />

                                <span
                                    title={input.name}

                                    className="min-w-0 flex-1 truncate font-mono text-xs font-medium"
                                >
                                    {input.name}
                                </span>

                                <span
                                    className={cn(
                                        "shrink-0 font-mono text-[10px]",

                                        SYMBOL_TYPE_COLORS[input.type],
                                    )}
                                >
                                    {input.type}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="text-muted-foreground">Domain</span>

                                <span className="break-all text-right font-mono">
                                    {formatInputDomain(input.domain)}
                                </span>
                            </div>

                            {input.range && isActiveDocument && (
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="text-muted-foreground">Position</span>

                                    <SourceLocationButton range={input.range} />
                                </div>
                            )}
                        </div>
                    ))
                )}
            </section>

            <section className="space-y-1.5 p-3">
                <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Related analysis
                </h3>

                <Button
                    variant="outline"

                    size="sm"

                    disabled={!hasCFG}

                    onClick={onOpenCFG}

                    className="h-auto min-h-7 w-full justify-start gap-2 whitespace-normal px-2 py-1.5 text-left text-xs"
                >
                    <GitBranch className="size-3.5 shrink-0 text-primary" />
                    View control flow graph
                </Button>

                <Button
                    variant="outline"

                    size="sm"

                    disabled={!hasDataFlow}

                    onClick={onOpenDataFlow}

                    className="h-auto min-h-7 w-full justify-start gap-2 whitespace-normal px-2 py-1.5 text-left text-xs"
                >
                    <Workflow className="size-3.5 shrink-0 text-primary" />
                    View data flow analysis
                </Button>
            </section>
        </section>
    )
}
