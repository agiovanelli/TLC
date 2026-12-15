// Consente di configurare la prossima generazione senza modificare i report precedenti.
import { useState } from "react"

import { RotateCcw, Settings2 } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"

import { useGenerationStore } from "@/stores/generationStore"

import {
    GENERATION_STRATEGY_LABELS,
    GENERATION_STRATEGY_DESCRIPTIONS,
} from "../utils/generationUtils"

import type { GenerationStrategy } from "@/types/generation"

const strategies = Object.keys(GENERATION_STRATEGY_LABELS) as GenerationStrategy[]

function MaxCasesInput({ value, onCommit }: { value: number; onCommit: (value: number) => void }) {
    const [draft, setDraft] = useState(String(value))

    function commit() {
        const parsed = Number(draft)

        if (draft.trim() === "" || !Number.isSafeInteger(parsed) || parsed < 1) {
            setDraft(String(value))

            return
        }

        onCommit(parsed)

        setDraft(String(parsed))
    }

    return (
        <input
            id="generation-max-cases"

            type="number"

            min={1}

            step={1}

            value={draft}

            onChange={(event) => setDraft(event.target.value)}

            onBlur={commit}

            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.currentTarget.blur()
                }
            }}

            className="h-7 w-20 rounded-md border bg-workspace px-2 text-right text-xs outline-none focus:border-ring"
        />
    )
}

export function GenerationSettings() {
    const configuration = useGenerationStore((state) => state.configuration)

    const updateConfiguration = useGenerationStore((state) => state.updateConfiguration)

    const resetConfiguration = useGenerationStore((state) => state.resetConfiguration)

    const [expanded, setExpanded] = useState(false)

    return (
        <section className="min-w-0 border-t bg-panel">
            <header className="flex items-center gap-2 p-2">
                <button
                    type="button"

                    aria-expanded={expanded}

                    onClick={() => setExpanded(!expanded)}

                    className="flex min-w-0 flex-1 items-center gap-2 rounded-sm p-1 text-left hover:bg-muted/50"
                >
                    <Settings2 className="size-3.5 shrink-0 text-primary" />

                    <span className="truncate text-xs font-medium">Generation settings</span>
                </button>

                <IconButton
                    icon={RotateCcw}

                    label="Reset generation settings"

                    onClick={resetConfiguration}
                />
            </header>

            {expanded && (
                <div className="space-y-3 px-3 pb-3">
                    <div className="space-y-1.5">
                        <label
                            htmlFor="generation-strategy"

                            className="text-xs text-muted-foreground"
                        >
                            Strategy
                        </label>

                        <select
                            id="generation-strategy"

                            value={configuration.strategy}

                            onChange={(event) =>
                                updateConfiguration({
                                    strategy: event.target.value as GenerationStrategy,
                                })
                            }

                            className="h-7 w-full rounded-md border bg-workspace px-2 text-xs outline-none focus:border-ring"
                        >
                            {strategies.map((strategy) => (
                                <option
                                    key={strategy}

                                    value={strategy}
                                >
                                    {GENERATION_STRATEGY_LABELS[strategy]}
                                </option>
                            ))}
                        </select>

                        <p className="text-[10px] text-muted-foreground">
                            {GENERATION_STRATEGY_DESCRIPTIONS[configuration.strategy]}
                        </p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <label
                            htmlFor="generation-max-cases"

                            className="text-xs text-muted-foreground"
                        >
                            Max cases per test
                        </label>

                        <MaxCasesInput
                            key={configuration.maxCasesPerTest}

                            value={configuration.maxCasesPerTest}

                            onCommit={(value) =>
                                updateConfiguration({
                                    maxCasesPerTest: value,
                                })
                            }
                        />
                    </div>

                    <p className="text-[10px] text-muted-foreground">
                        Settings apply to the next generation.
                    </p>
                </div>
            )}
        </section>
    )
}
