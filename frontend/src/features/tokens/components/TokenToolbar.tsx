import { AnalysisSeparator } from "@/components/analysis/AnalysisSeparator"

import { List, Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SearchInput } from "@/components/common/SearchInput"

import { cn } from "@/lib/utils"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { getTokenCounts } from "../utils/tokenUtils"

import type { LexerToken } from "@/types/token"

import { AnalysisToolbar } from "@/components/analysis/AnalysisToolbar"

interface TokenToolbarProps {
    tokens: LexerToken[]
    disabled: boolean
}

export function TokenToolbar({ tokens, disabled }: TokenToolbarProps) {
    const { searchQuery, showHiddenTokens } = useViewerPreferencesStore((state) => state.tokens)

    const setSearchQuery = useViewerPreferencesStore((state) => state.setTokenSearchQuery)

    const setShowHiddenTokens = useViewerPreferencesStore((state) => state.setShowHiddenTokens)

    const counts = getTokenCounts(tokens)

    return (
        <AnalysisToolbar>
            <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
                <List className="size-4 text-primary" />

                <span className="tabular-nums">{disabled ? "—" : counts.total} tokens</span>
            </div>

            <AnalysisSeparator />

            <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                aria-pressed={showHiddenTokens}
                onClick={() => setShowHiddenTokens(!showHiddenTokens)}
                title="Show tokens outside the default channel"
                className={cn(
                    "h-7 gap-1.5 px-2 text-xs",
                    showHiddenTokens && "bg-selection text-selection-foreground",
                )}
            >
                {showHiddenTokens ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                Hidden tokens
                <span className="text-muted-foreground">{disabled ? "—" : counts.hidden}</span>
            </Button>

            <div className="flex-1" />

            <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search tokens..."
                label="Search tokens"
                disabled={disabled}
                className="min-w-32"
            />
        </AnalysisToolbar>
    )
}
