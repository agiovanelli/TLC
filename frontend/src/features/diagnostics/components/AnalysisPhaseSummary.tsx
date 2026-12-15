// Distingue le fasi non eseguite dagli stati non comunicati dal compilatore.
import { CircleCheck, CircleX, CircleMinus, CircleHelp } from "lucide-react"

import { cn } from "@/lib/utils"
import { ANALYSIS_PHASE_ORDER } from "@/types/diagnostic"
import type { AnalysisPhase, AnalysisPhaseResult, AnalysisPhaseStatus } from "@/types/diagnostic"
import type { LucideIcon } from "lucide-react"

const PHASE_LABELS: Record<AnalysisPhase, string> = {
    lexical: "Lexer",
    syntactic: "Parser",
    ast: "AST",
    semantic: "Semantic",
    "control-flow": "CFG",
    "data-flow": "Data Flow",
    "test-analysis": "Test Quality",
}

type DisplayStatus = AnalysisPhaseStatus | "UNKNOWN"

const STATUS_APPEARANCE: Record<
    DisplayStatus,
    {
        label: string
        icon: LucideIcon
        className: string
    }
> = {
    COMPLETED: { label: "Completed", icon: CircleCheck, className: "text-success" },
    FAILED: { label: "Failed", icon: CircleX, className: "text-error" },
    NOT_EXECUTED: { label: "Not executed", icon: CircleMinus, className: "text-muted-foreground" },
    UNKNOWN: { label: "Not reported", icon: CircleHelp, className: "text-muted-foreground" },
}

interface AnalysisPhaseSummaryProps {
    phases?: readonly AnalysisPhaseResult[]
}

export function AnalysisPhaseSummary({ phases }: AnalysisPhaseSummaryProps) {
    const byPhase = new Map(phases?.map((result) => [result.phase, result]))
    const completed = ANALYSIS_PHASE_ORDER.filter(
        (phase) => byPhase.get(phase)?.status === "COMPLETED",
    ).length
    const failed = ANALYSIS_PHASE_ORDER.filter(
        (phase) => byPhase.get(phase)?.status === "FAILED",
    ).length

    return (
        <section aria-label="Last analysis phases" className="min-w-0 shrink-0 border-b px-3 py-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                <span className="font-medium">Last analysis phases</span>
                {phases?.length ? (
                    <>
                        <span className="text-muted-foreground tabular-nums">
                            {completed}/{ANALYSIS_PHASE_ORDER.length} completed
                        </span>
                        {failed > 0 && <span className="text-error">{failed} failed</span>}
                    </>
                ) : (
                    <span className="text-muted-foreground">Phase status not reported</span>
                )}
            </div>
            <div className="mt-1.5 flex items-center gap-2 overflow-x-auto pb-1">
                {ANALYSIS_PHASE_ORDER.map((phase) => {
                    const result = byPhase.get(phase)
                    const appearance = STATUS_APPEARANCE[result?.status ?? "UNKNOWN"]
                    const Icon = appearance.icon
                    const label = `${PHASE_LABELS[phase]}: ${appearance.label}`

                    return (
                        <div
                            key={phase}
                            title={result?.message ? `${label} — ${result.message}` : label}
                            className="flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-[11px]"
                        >
                            <Icon
                                aria-hidden="true"
                                className={cn("size-3.5", appearance.className)}
                            />
                            <span>{PHASE_LABELS[phase]}</span>
                            <span className={appearance.className}>{appearance.label}</span>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}
