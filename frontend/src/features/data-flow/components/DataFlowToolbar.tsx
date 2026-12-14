import { Workflow, Table2, ListTree, Variable } from "lucide-react"

import { AnalysisToolbar } from "@/components/analysis/AnalysisToolbar"
import { TestSelector } from "@/components/analysis/TestSelector"

import { GraphToolbar } from "@/components/graph/GraphToolbar"
import { GraphCoverageControl } from "@/components/graph/GraphCoverageControl"

import { SearchInput } from "@/components/common/SearchInput"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import type {
    BlockAnalysisKind,
    DataFlowViewMode,
    DataFlowVariable,
    TestDataFlow,
} from "@/types/dataFlow"

import type { GraphDirection } from "@/types/graph"

import { BLOCK_ANALYSIS_OPTIONS } from "../utils/blockAnalysisUtils"

interface DataFlowToolbarProps {
    blockAnalysisKind: BlockAnalysisKind

    onBlockAnalysisKindChange: (kind: BlockAnalysisKind) => void
    tests: readonly TestDataFlow[]

    selectedTestId: string | null

    onTestSelect: (testId: string) => void

    variables: readonly DataFlowVariable[]

    selectedSymbolId: string | null

    onSymbolSelect: (symbolId: string | null) => void

    viewMode: DataFlowViewMode

    onViewModeChange: (mode: DataFlowViewMode) => void

    direction: GraphDirection

    onDirectionChange: (direction: GraphDirection) => void

    showMinimap: boolean

    onShowMinimapChange: (show: boolean) => void

    showCoverage: boolean

    coverageAvailable: boolean

    onShowCoverageChange: (show: boolean) => void

    searchQuery: string

    onSearchQueryChange: (query: string) => void

    nodeCount: number

    edgeCount: number

    chainCount: number

    blockCount: number

    disabled: boolean
}

const viewModes = [
    {
        id: "graph",
        label: "Def-Use Graph",
        icon: Workflow,
    },
    {
        id: "chains",
        label: "Def-Use Chains",
        icon: Table2,
    },
    {
        id: "blocks",
        label: "Block Analysis",
        icon: ListTree,
    },
] as const

export function DataFlowToolbar({
    tests,
    selectedTestId,
    onTestSelect,
    variables,
    selectedSymbolId,
    onSymbolSelect,
    viewMode,
    onViewModeChange,
    direction,
    onDirectionChange,
    showMinimap,
    onShowMinimapChange,
    showCoverage,
    coverageAvailable,
    onShowCoverageChange,
    searchQuery,
    onSearchQueryChange,
    nodeCount,
    edgeCount,
    chainCount,
    blockCount,
    blockAnalysisKind,
    onBlockAnalysisKindChange,
    disabled,
}: DataFlowToolbarProps) {
    const selectors = (
        <>
            <TestSelector
                tests={tests}
                selectedTestId={selectedTestId}
                onSelect={onTestSelect}
                disabled={disabled}
            />

            {viewMode === "blocks" && (
                <select
                    aria-label="Block analysis type"
                    value={blockAnalysisKind}
                    disabled={disabled}
                    onChange={(event) => {
                        const option = BLOCK_ANALYSIS_OPTIONS.find(
                            (item) => item.id === event.target.value,
                        )
                        if (option) onBlockAnalysisKindChange(option.id)
                    }}
                    className="h-7 min-w-36 rounded-md border bg-workspace px-2 text-xs outline-none focus:border-ring disabled:opacity-50"
                >
                    {BLOCK_ANALYSIS_OPTIONS.map((option) => (
                        <option key={option.id} value={option.id}>
                            {option.label}
                        </option>
                    ))}
                </select>
            )}

            {viewMode !== "blocks" && (
                <div className="flex min-w-0 items-center gap-2">
                    <Variable className="size-3.5 shrink-0 text-muted-foreground" />

                    <select
                        aria-label="Filter by variable"

                        value={selectedSymbolId ?? ""}

                        disabled={disabled || variables.length === 0}

                        onChange={(event) => onSymbolSelect(event.target.value || null)}

                        className="h-7 min-w-24 max-w-48 rounded-md border bg-workspace px-2 text-xs outline-none focus:border-ring disabled:opacity-50"
                    >
                        <option value="">All variables</option>

                        {variables.map((variable) => (
                            <option key={variable.symbolId} value={variable.symbolId}>
                                {variable.name} ({variable.scopeName})
                            </option>
                        ))}
                    </select>
                </div>
            )}
        </>
    )

    return (
        <div className="shrink-0">
            <AnalysisToolbar>
                {viewModes.map((mode) => {
                    const Icon = mode.icon

                    const isActive = mode.id === viewMode

                    return (
                        <Button
                            key={mode.id}
                            type="button"
                            variant="ghost"
                            size="sm"

                            aria-pressed={isActive}

                            onClick={() => onViewModeChange(mode.id)}

                            className={cn(
                                "h-7 gap-1.5 px-2 text-xs",

                                isActive && "bg-selection text-selection-foreground",
                            )}
                        >
                            <Icon className="size-3.5" />

                            {mode.label}
                        </Button>
                    )
                })}
            </AnalysisToolbar>

            {viewMode === "graph" ? (
                <GraphToolbar
                    nodeCount={nodeCount}
                    edgeCount={edgeCount}

                    direction={direction}
                    onDirectionChange={onDirectionChange}

                    showMinimap={showMinimap}
                    onShowMinimapChange={onShowMinimapChange}

                    searchQuery={searchQuery}
                    onSearchQueryChange={onSearchQueryChange}

                    disabled={disabled || nodeCount === 0}
                >
                    <div className="h-4 w-px bg-border" />

                    <GraphCoverageControl
                        enabled={showCoverage}

                        available={!disabled && nodeCount > 0 && coverageAvailable}

                        onChange={onShowCoverageChange}
                    />

                    <div className="h-4 w-px bg-border" />

                    {selectors}
                </GraphToolbar>
            ) : (
                <AnalysisToolbar>
                    <div className="px-2 text-xs tabular-nums text-muted-foreground">
                        {viewMode === "chains"
                            ? `${disabled ? "—" : chainCount} chains`
                            : `${disabled ? "—" : blockCount} blocks`}
                    </div>

                    <div className="h-4 w-px bg-border" />

                    {selectors}

                    <div className="flex-1" />

                    <SearchInput
                        value={searchQuery}

                        onChange={onSearchQueryChange}

                        placeholder={
                            viewMode === "chains" ? "Search chains..." : "Search blocks..."
                        }

                        label="Search data flow results"

                        disabled={disabled}

                        className="min-w-32"
                    />
                </AnalysisToolbar>
            )}
        </div>
    )
}
