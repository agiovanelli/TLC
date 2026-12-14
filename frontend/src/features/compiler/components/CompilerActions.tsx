import { ScanSearch, ListChecks, Play, Square, LoaderCircle } from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

import { useCompilerAvailability } from "@/hooks/useCompilerAvailability"
import { useCompilerOperation } from "@/hooks/useCompilerOperation"

import {
    analyzeActiveDocument,
    generateActiveDocumentTests,
    runActiveDocumentTests,
    cancelCompilerOperation,
} from "@/services/compiler/compilerService"

import type { CompilerActionAvailability } from "@/services/compiler/compilerAvailability"

interface CompilerActionButtonProps {
    label: string

    icon: LucideIcon

    availability: CompilerActionAvailability

    loading: boolean

    variant?: "default" | "ghost"

    tooltip?: string

    onClick: () => void
}

function CompilerActionButton({
    label,
    icon: Icon,
    availability,
    loading,
    variant = "ghost",
    tooltip,
    onClick,
}: CompilerActionButtonProps) {
    const disabled = !availability.enabled || loading

    const tooltipContent = loading
        ? `${label} in progress...`
        : disabled
          ? (availability.reason ?? `${label} is unavailable`)
          : (tooltip ?? label)

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span
                    className="inline-flex shrink-0"
                    tabIndex={disabled ? 0 : undefined}
                    aria-label={disabled ? tooltipContent : undefined}
                >
                    <Button
                        type="button"
                        variant={variant}
                        size="sm"
                        disabled={disabled}
                        aria-busy={loading}
                        onClick={onClick}
                        className="gap-1.5 whitespace-nowrap"
                    >
                        {loading ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <Icon className="size-4" />
                        )}

                        {label}
                    </Button>
                </span>
            </TooltipTrigger>

            <TooltipContent>{tooltipContent}</TooltipContent>
        </Tooltip>
    )
}

export function CompilerActions() {
    const availability = useCompilerAvailability()

    const { isBusy, isAnalyzing, isGenerating, isRunning } = useCompilerOperation()

    const selectedCaseCount = availability.selectedCases.length

    return (
        <div className="flex shrink-0 items-center gap-1">
            <CompilerActionButton
                label="Analyze"
                icon={ScanSearch}
                availability={availability.analyze}
                loading={isAnalyzing}
                tooltip="Analyze the active source document"
                onClick={() => {
                    void analyzeActiveDocument()
                }}
            />

            <CompilerActionButton
                label="Generate"
                icon={ListChecks}
                availability={availability.generate}
                loading={isGenerating}
                tooltip="Generate test cases using the current configuration"
                onClick={() => {
                    void generateActiveDocumentTests()
                }}
            />

            <CompilerActionButton
                label="Run"
                icon={Play}
                variant="default"
                availability={availability.run}
                loading={isRunning}
                tooltip={`Run ${selectedCaseCount} selected test ${
                    selectedCaseCount === 1 ? "case" : "cases"
                }`}
                onClick={() => {
                    void runActiveDocumentTests()
                }}
            />

            {isBusy && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label="Cancel compiler operation"
                            onClick={() => {
                                cancelCompilerOperation()
                            }}
                            className="gap-1.5 border-error/30 text-error hover:bg-error/10 hover:text-error"
                        >
                            <Square className="size-3.5 fill-current" />
                            Cancel
                        </Button>
                    </TooltipTrigger>

                    <TooltipContent>Cancel the current compiler operation</TooltipContent>
                </Tooltip>
            )}
        </div>
    )
}
