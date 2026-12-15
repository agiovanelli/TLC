import { AnalysisSeparator } from "@/components/analysis/AnalysisSeparator"

import { Workflow, ArrowDown, ArrowRight, Map } from "lucide-react"

import type { ReactNode } from "react"

import { AnalysisToolbar } from "@/components/analysis/AnalysisToolbar"

import { SearchInput } from "@/components/common/SearchInput"
import { IconButton } from "@/components/common/IconButton"

import type { GraphDirection } from "@/types/graph"

interface GraphToolbarProps {
    nodeCount: number
    edgeCount: number

    direction: GraphDirection

    onDirectionChange: (direction: GraphDirection) => void

    showMinimap: boolean

    onShowMinimapChange: (show: boolean) => void

    searchQuery: string

    onSearchQueryChange: (query: string) => void

    disabled?: boolean

    children?: ReactNode
}

export function GraphToolbar({
    nodeCount,
    edgeCount,
    direction,
    onDirectionChange,
    showMinimap,
    onShowMinimapChange,
    searchQuery,
    onSearchQueryChange,
    disabled = false,
    children,
}: GraphToolbarProps) {
    return (
        <AnalysisToolbar>
            <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
                <Workflow className="size-4 text-primary" />

                <span className="tabular-nums">{disabled ? "—" : nodeCount} nodes</span>

                <span className="tabular-nums">{disabled ? "—" : edgeCount} edges</span>
            </div>

            <AnalysisSeparator />

            <IconButton
                icon={ArrowDown}
                label="Vertical layout"
                disabled={disabled}
                aria-pressed={direction === "DOWN"}
                onClick={() => onDirectionChange("DOWN")}
                className={direction === "DOWN" ? "bg-selection text-selection-foreground" : ""}
            />

            <IconButton
                icon={ArrowRight}
                label="Horizontal layout"
                disabled={disabled}
                aria-pressed={direction === "RIGHT"}
                onClick={() => onDirectionChange("RIGHT")}
                className={direction === "RIGHT" ? "bg-selection text-selection-foreground" : ""}
            />

            <AnalysisSeparator />

            <IconButton
                icon={Map}
                label="Toggle minimap"
                disabled={disabled}
                aria-pressed={showMinimap}
                onClick={() => onShowMinimapChange(!showMinimap)}
                className={showMinimap ? "bg-selection text-selection-foreground" : ""}
            />

            {children}

            <div className="flex-1" />

            <SearchInput
                value={searchQuery}
                onChange={onSearchQueryChange}
                placeholder="Search nodes..."
                label="Search graph nodes"
                disabled={disabled}
                className="min-w-32"
            />
        </AnalysisToolbar>
    )
}
